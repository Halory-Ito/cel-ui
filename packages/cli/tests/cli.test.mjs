import assert from "node:assert/strict"
import { execFile, execFileSync, execSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { test } from "node:test"
import { promisify } from "node:util"
import ts from "typescript"

const run = promisify(execFile)
test("packed CLI installs standalone sources", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "cel-cli-"))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !/^npm_config_/i.test(key)),
  )
  const [{ filename }] = JSON.parse(
    execSync("npm pack --offline --ignore-scripts --json", {
      cwd: resolve(import.meta.dirname, ".."),
      env: { ...env, npm_config_pack_destination: root },
      encoding: "utf8",
    }),
  )
  execFileSync("tar", ["-xf", join(root, filename), "-C", root])
  const pkg = join(root, "package")
  const bin = join(pkg, JSON.parse(readFileSync(join(pkg, "package.json"), "utf8")).bin["cel-ui"])
  const project = join(root, "consumer")
  mkdirSync(project)
  const cli = async (...args) =>
    (await run(process.execPath, [bin, ...args], { cwd: project })).stdout
  const dir = join(project, "ui")
  await cli("init", "--dir", "ui")
  await assert.rejects(cli("init"), /already exists/)
  const entries = (await cli("list")).trim().split(/\s+/)
  assert.deepEqual(
    entries.sort(),
    [
      "accordion",
      "badge",
      "button",
      "card",
      "checkbox",
      "dialog",
      "fab",
      "input",
      "motion",
      "popover",
      "select",
      "switch",
      "tabs",
      "toast",
      "tooltip",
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
    ].sort(),
  )
  await cli("add", "button", "--dry-run")
  assert.equal(existsSync(dir), false)
  await cli("add", "button")
  assert.deepEqual(readdirSync(join(dir, "components")), ["button"])
  assert.equal(existsSync(join(dir, "core", "toggle.ts")), false)
  assert.match(await cli("add", "button", "button"), /0 changed/)
  const shared = join(dir, "core", "styles.ts")
  writeFileSync(shared, "// local edit")
  await assert.rejects(cli("add", "checkbox"), /No changes made/)
  assert.equal(readFileSync(shared, "utf8"), "// local edit")
  assert.equal(existsSync(join(dir, "checkbox.ts")), false)
  await cli("add", ...entries, "--overwrite")
  await assert.rejects(cli("add", "unknown"), /Unknown item/)
  await assert.rejects(cli("add", "card", "--dir", "../outside"), /project-relative/)
  const main = join(project, "main.ts")
  writeFileSync(
    main,
    entries.map((name) => 'import "./ui/' + name + '"').join("\n") +
      '\ndocument.createElement("cel-switch").checked=true',
  )
  const program = ts.createProgram([main], {
    strict: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: [],
    noEmit: true,
    noUncheckedSideEffectImports: true,
  })
  assert.deepEqual(
    ts
      .getPreEmitDiagnostics(program)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n")),
    [],
  )

  await t.test("HTTP registry only requests the selected dependency graph", async (sub) => {
    const requests = []
    const server = createServer((req, res) => {
      requests.push(req.url)
      const name = req.url.split("/").pop()
      if (!/^[a-z-]+\.json$/.test(name)) return res.writeHead(404).end()
      res.end(readFileSync(join(pkg, "registry", name)))
    })
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
    sub.after(() => server.close())
    await cli(
      "add",
      "select",
      "card",
      "--registry",
      `http://127.0.0.1:${server.address().port}/r`,
      "--dir",
      "remote",
    )
    assert.ok(existsSync(join(project, "remote/components/select/option.ts")))
    assert.equal(requests.length, new Set(requests).size)
    assert.ok(!requests.some((url) => url.includes("button")))
  })

  await t.test("rejects malformed or inconsistent registries before writing", async () => {
    const registry = join(pkg, "registry")
    const path = join(registry, "index.json")
    const index = JSON.parse(readFileSync(path, "utf8"))
    const item = {
      name: "card",
      registryDependencies: [],
      files: [{ path: "../outside.ts", content: "" }],
    }
    const save = () => {
      const json = JSON.stringify(item)
      writeFileSync(join(registry, "card.json"), json)
      index.hashes.card = createHash("sha256").update(json).digest("hex")
    }
    save()
    const add = () => cli("add", "card", "--dir", "invalid", "--registry", registry)
    await assert.rejects(add(), /Checksum mismatch/)
    writeFileSync(path, JSON.stringify(index))
    await assert.rejects(add(), /Invalid source path/)
    item.registryDependencies.push("card")
    save()
    writeFileSync(path, JSON.stringify(index))
    await assert.rejects(add(), /Circular dependency/)
    assert.ok(!existsSync(join(project, "invalid")))
  })
})
