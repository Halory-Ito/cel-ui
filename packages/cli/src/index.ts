#!/usr/bin/env node
import { lstat, mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, isAbsolute, join, normalize, sep } from "node:path"
import { parseArgs } from "node:util"
import { registry } from "./registry.js"

const configFile = "cel-ui.json"
const usage = `cel-ui init [--dir src/components/cel] [--registry URL|directory]
cel-ui list
cel-ui add button [switch ...] [--dry-run] [--overwrite]
--dir and --registry override cel-ui.json. Only install from trusted registries.`

async function stat(path: string) {
  try {
    return await lstat(path)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error
    return undefined
  }
}

async function checkTarget(path: string) {
  const parts = path.split(sep)
  let current = ""
  for (const part of parts) {
    current = join(current, part)
    const info = await stat(current)
    if (!info) return false
    if (
      info.isSymbolicLink() ||
      (current === path ? !info.isFile() || info.nlink > 1 : !info.isDirectory())
    )
      throw Error("Unsafe target: " + current)
  }
  return true
}

async function main() {
  const {
    positionals: [command, ...names],
    values,
  } = parseArgs({
    allowPositionals: true,
    options: {
      dir: { type: "string" },
      registry: { type: "string" },
      overwrite: { type: "boolean" },
      "dry-run": { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  })
  if (!command || values.help) {
    console.log(usage)
    return
  }
  if (!["init", "list", "add"].includes(command) || (command === "add") !== Boolean(names.length))
    throw Error(usage)
  const exists = await checkTarget(configFile)
  const config = exists ? JSON.parse(await readFile(configFile, "utf8")) : {}
  const dir = values.dir ?? config.dir ?? "src/components/cel"
  const source = values.registry ?? config.registry
  if (
    typeof dir !== "string" ||
    !dir ||
    isAbsolute(dir) ||
    dir.includes(":") ||
    dir.split(/[\\/]/).some((part) => part === ".." || part.toLowerCase() === ".git") ||
    normalize(dir) === "."
  )
    throw Error("Use a project-relative directory")
  if (source !== undefined && (typeof source !== "string" || !source))
    throw Error("Invalid registry")
  const dry = values["dry-run"]
  if (command === "init") {
    if (exists) throw Error(configFile + " already exists")
    if (!dry)
      await writeFile(configFile, JSON.stringify({ dir, registry: source }, null, 2) + "\n", {
        flag: "wx",
      })
    console.log((dry ? "Would create " : "Created ") + configFile)
    return
  }
  const repo = await registry(source ?? join(import.meta.dirname, "../registry"))
  if (command === "list") {
    console.log(repo.entries.join("\n"))
    return
  }
  const files = await repo.collect(names)
  const changes = []
  const conflicts = []
  for (const [relative, content] of files) {
    const path = join(dir, relative)
    const present = await checkTarget(path)
    if (present) {
      if ((await readFile(path, "utf8")).replaceAll("\r\n", "\n") === content) continue
      if (!values.overwrite) {
        conflicts.push(path)
        continue
      }
    }
    changes.push({ path, content, present })
  }
  if (conflicts.length)
    throw Error(
      "Existing files differ. No changes made. Review before using --overwrite:\n" +
        conflicts.join("\n"),
    )
  for (const { path, content, present } of changes) {
    console.log((present ? "update " : "create ") + path)
    if (dry) continue
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, content, { flag: present ? "w" : "wx" })
  }
  console.log(
    `${dry ? "Preview: " : ""}${changes.length} changed, ${files.size - changes.length} unchanged`,
  )
}
main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
