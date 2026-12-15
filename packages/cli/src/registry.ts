import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"

const isName = (value: unknown): value is string =>
  typeof value === "string" && /^[a-z][a-z0-9-]*$/.test(value)

export async function registry(source: string) {
  async function load(name: string) {
    if (!isName(name)) throw Error("Invalid registry name")
    const file = name + ".json"
    if (!/^https?:\/\//i.test(source)) return readFile(resolve(source, file), "utf8")
    const response = await fetch(source.replace(/\/+$/, "") + "/" + file, {
      signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) throw Error(file + ": HTTP " + response.status)
    return response.text()
  }
  const index = JSON.parse(await load("index"))
  if (!Array.isArray(index?.entries) || !index.entries.every(isName) || !index.hashes)
    throw Error("Invalid registry index")
  const entries: string[] = index.entries
  async function collect(names: string[]) {
    const files = new Map<string, string>()
    const done = new Set<string>()
    const visiting = new Set<string>()
    async function visit(name: string) {
      if (done.has(name)) return
      if (visiting.has(name)) throw Error("Circular dependency: " + name)
      if (!isName(name) || !Object.hasOwn(index.hashes, name))
        throw Error("Missing dependency: " + name)
      visiting.add(name)
      const json = await load(name)
      if (createHash("sha256").update(json).digest("hex") !== index.hashes[name])
        throw Error("Checksum mismatch: " + name)
      const item = JSON.parse(json)
      if (
        item?.name !== name ||
        !Array.isArray(item.registryDependencies) ||
        !Array.isArray(item.files) ||
        !item.files.length
      )
        throw Error("Invalid registry item: " + name)
      for (const dep of item.registryDependencies) await visit(dep)
      for (const file of item.files) {
        if (
          typeof file?.path !== "string" ||
          !/^([a-z][a-z0-9-]*\/)*[a-z][a-z0-9-]*\.ts$/.test(file.path) ||
          typeof file.content !== "string"
        )
          throw Error("Invalid source path or content")
        if (files.has(file.path)) throw Error("Duplicate file: " + file.path)
        files.set(file.path, file.content)
      }
      visiting.delete(name)
      done.add(name)
    }
    for (const name of names) {
      if (!entries.includes(name))
        throw Error("Unknown item: " + name + ". Available: " + entries.join(", "))
      await visit(name)
    }
    return files
  }
  return { entries, collect }
}
