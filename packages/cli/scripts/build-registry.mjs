import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, writeFileSync, readdirSync, unlinkSync } from "node:fs"
import { resolve, relative, sep } from "node:path"
import ts from "typescript"

const src = resolve(import.meta.dirname, "../../cel-ui/src")
const output = resolve(import.meta.dirname, "../registry")
const read = (path) => readFileSync(path, "utf8").replaceAll("\r\n", "\n")
const pkg = JSON.parse(read(resolve(src, "../package.json")))
const entries = Object.keys(pkg.exports)
  .filter((key) => key.startsWith("./") && key !== "./register" && !key.endsWith(".css"))
  .map((key) => key.slice(2))
const items = new Map()
const visited = new Set()

function visit(file) {
  const path = relative(src, file).split(sep).join("/")
  if (!/^[a-z][a-z0-9/-]*\.ts$/.test(path)) throw Error("Unexpected registry source: " + path)
  const [folder, component] = path.split("/")
  const name =
    folder === "components"
      ? component
      : path === "motion/index.ts"
        ? "motion"
        : path.slice(0, -3).replaceAll("/", "-")
  if (visited.has(path)) return name
  visited.add(path)
  const item = items.get(name) ?? { name, registryDependencies: new Set(), files: [] }
  items.set(name, item)
  const content = read(file)
  item.files.push({ path, content })
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest)
  for (const node of source.statements) {
    if (!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node)) continue
    const spec = node.moduleSpecifier?.text
    if (!spec) continue
    const target = ts.resolveModuleName(
      spec,
      file,
      { moduleResolution: ts.ModuleResolutionKind.Bundler },
      ts.sys,
    ).resolvedModule
    if (!spec.startsWith(".") || !target) throw Error("Unresolved local dependency: " + spec)
    const dep = visit(target.resolvedFileName)
    if (dep !== name) item.registryDependencies.add(dep)
  }
  return name
}

for (const entry of entries)
  visit(
    resolve(src, pkg.exports["./" + entry].types.replace("./dist/", "").replace(".d.ts", ".ts")),
  )
mkdirSync(output, { recursive: true })
const hashes = {}
for (const item of items.values()) {
  const json =
    JSON.stringify({ ...item, registryDependencies: [...item.registryDependencies].sort() }) + "\n"
  hashes[item.name] = createHash("sha256").update(json).digest("hex")
  writeFileSync(resolve(output, item.name + ".json"), json)
}
writeFileSync(
  resolve(output, "index.json"),
  JSON.stringify({ version: pkg.version, entries, hashes }, null, 2) + "\n",
)
for (const file of readdirSync(output)) {
  if (/^[a-z0-9-]+\.json$/.test(file) && file !== "index.json" && !items.has(file.slice(0, -5)))
    unlinkSync(resolve(output, file))
}
console.log(`Registry: ${entries.length} public entries, ${visited.size} source files`)
