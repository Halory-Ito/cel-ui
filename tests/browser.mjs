import { existsSync } from "node:fs"
import { chromium } from "playwright"

export function launchBrowser() {
  const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
  return chromium.launch(existsSync(edge) ? { channel: "msedge" } : {})
}
