import { readFileSync, writeFileSync } from "node:fs"
const version = JSON.parse(readFileSync("packages/cel-ui/package.json", "utf8")).version
const entry = "packages/cel-ui/src/index.ts"
writeFileSync(
  entry,
  readFileSync(entry, "utf8").replace(
    /export const version = ".*"/,
    `export const version = "${version}"`,
  ),
)
