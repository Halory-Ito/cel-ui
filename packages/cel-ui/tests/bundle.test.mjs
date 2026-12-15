import assert from "node:assert/strict"
import { execFileSync, execSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { test } from "node:test"
import { gzipSync } from "node:zlib"
import ts from "typescript"
import { build } from "vite"
import { launchBrowser } from "../../../tests/browser.mjs"

function unpack(root) {
  const destination = join(root, "node_modules", "@cel-ui/core")
  mkdirSync(destination, { recursive: true })
  // pnpm passes its own npm_config_* settings to child scripts.
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !/^npm_config_/i.test(key)),
  )
  const result = execSync("npm pack --offline --ignore-scripts --json", {
    cwd: resolve(import.meta.dirname, ".."),
    env: { ...env, npm_config_pack_destination: root },
    encoding: "utf8",
  })
  const [{ filename }] = JSON.parse(result)
  execFileSync("tar", ["-xf", join(root, filename), "-C", destination, "--strip-components=1"])
  const pkg = JSON.parse(readFileSync(join(destination, "package.json"), "utf8"))
  assert.deepEqual(pkg.dependencies ?? {}, {})
  for (const entry of Object.values(pkg.exports)) {
    const files = typeof entry === "string" ? [entry] : [entry.import, entry.types]
    for (const file of files) assert.ok(readFileSync(join(destination, file)).length, file)
  }
}

async function bundle(root, source) {
  const input = join(root, "main.js")
  writeFileSync(input, source)
  const result = await build({
    root,
    configFile: false,
    publicDir: false,
    logLevel: "error",
    build: {
      write: false,
      minify: true,
      target: "es2022",
      rolldownOptions: { input, preserveEntrySignatures: "strict" },
    },
  })
  assert.equal(result.output.length, 1, "expected a self-contained consumer bundle")
  const [chunk] = result.output
  assert.equal(chunk.type, "chunk")
  assert.deepEqual(chunk.imports, [])
  const retained = Object.entries(chunk.modules)
    .filter(([, mod]) => mod.renderedLength > 0)
    .map(([id]) => id.replaceAll("\\", "/").split("/").pop())
  return { code: chunk.code.trim(), retained }
}

const names = [
  "button",
  "switch",
  "checkbox",
  "select",
  "card",
  "badge",
  "input",
  "accordion",
  "tabs",
  "tooltip",
  "dialog",
  "toast",
  "fab",
  "radio",
  "slider",
  "segmented-control",
  "progress",
  "spinner",
  "skeleton",
  "dropdown-menu",
  "drawer",
  "avatar",
  "textarea",
  "popover",
]
const cases = [
  [
    "unused",
    'import { CelButton } from "@cel-ui/core"; import { squash } from "@cel-ui/core/motion"',
    [],
    0,
  ],
  ["core", 'export {CelElement,adoptStyles,define} from "@cel-ui/core"', [], 2000],
  ["motion", 'export * from "@cel-ui/core/motion"', [], 3000],
  ["squash", 'export {squash} from "@cel-ui/core/motion"', [], 1500],
  [
    "manual",
    'import {CelButton} from "@cel-ui/core"; customElements.define("cel-button",CelButton)',
    ["button"],
    3200,
  ],
  ...names.map((name) => [name, `import "@cel-ui/core/${name}"`, [name], 3500]),
  [
    "mixed",
    'import "@cel-ui/core/button";import "@cel-ui/core/switch"',
    ["button", "switch"],
    4500,
  ],
  ["register", 'import "@cel-ui/core/register"', names, 15000],
]

test("packed cel-ui consumer", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "cel-ui-"))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  unpack(root)
  await t.test("public declarations resolve without workspace aliases", () => {
    const input = join(root, "example.ts")
    writeFileSync(
      input,
      `
      import "@cel-ui/core/register"
      import {CelButton, CelSwitch, CelCheckbox} from "@cel-ui/core"
      import {squash} from "@cel-ui/core/motion"
      const button:CelButton=document.createElement("cel-button")
      const toggle:CelSwitch=document.createElement("cel-switch")
      const box:CelCheckbox=document.createElement("cel-checkbox")
      document.createElement("cel-select").value="apple"
      document.createElement("cel-card").setAttribute("hoverable","")
      toggle.checked=box.checked
      const result:Animation|null=squash(button)
    `,
    )
    const program = ts.createProgram([input], {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      strict: true,
      noEmit: true,
      types: [],
      noUncheckedSideEffectImports: true,
    })
    assert.deepEqual(
      ts
        .getPreEmitDiagnostics(program)
        .map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n")),
      [],
    )
  })
  const browser = await launchBrowser()
  t.after(() => browser.close())
  for (const [name, source, expected, limit] of cases) {
    await t.test(name, async (sub) => {
      const { code, retained } = await bundle(root, source)
      const bytes = code ? gzipSync(code, { level: 9 }).length : 0
      sub.diagnostic(`${Buffer.byteLength(code)} B minified / ${bytes} B gzip (limit ${limit} B)`)
      assert.ok(bytes <= limit, `${name} exceeds gzip budget`)
      if (name === "unused") assert.equal(code, "")
      else assert.ok(bytes > 0, "used exports must survive bundling")
      // Vite emits component implementation chunks separately from registration entries.
      for (const component of names) {
        assert.equal(
          retained.some((file) => file.startsWith(component + "-")),
          expected.includes(component),
          component + " implementation in " + retained.join(", "),
        )
      }
      if (name === "squash") {
        assert.match(code, /scale\(/)
        assert.doesNotMatch(code, /translateX\(|rotate\(|HTMLElement|customElements/)
      }
      const page = await browser.newPage()
      sub.after(() => page.close())
      const actual = await page.evaluate(
        async ({ code, names }) => {
          const mod = await import("data:text/javascript;charset=utf-8," + encodeURIComponent(code))
          if (
            mod.squash &&
            !mod.squash(document.body, { duration: 50 }) &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            throw Error("motion missing")
          return names.filter((name) => {
            const tag = "cel-" + name
            if (!customElements.get(tag)) return false
            const el = document.createElement(tag)
            document.body.append(el)
            if (!el.shadowRoot?.querySelector("[part=base]"))
              throw Error(tag + " failed to upgrade")
            return true
          })
        },
        { code, names },
      )
      assert.deepEqual(actual, expected)
    })
  }
})
