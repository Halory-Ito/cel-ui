// Share immutable sheets within one document. Sheets cannot cross document boundaries.
const sheets = new WeakMap<Document, Map<string, CSSStyleSheet>>()

export function adoptStyles(root: ShadowRoot, css: string): void {
  const doc = root.ownerDocument
  const Sheet = doc.defaultView?.CSSStyleSheet
  if (!Sheet?.prototype.replaceSync || !("adoptedStyleSheets" in root)) {
    if (Array.from(root.querySelectorAll("style")).some((node) => node.textContent === css)) return
    const style = doc.createElement("style")
    style.textContent = css
    root.prepend(style)
    return
  }
  let cache = sheets.get(doc)
  if (!cache) {
    cache = new Map()
    sheets.set(doc, cache)
  }
  let sheet = cache.get(css)
  if (!sheet) {
    sheet = new Sheet()
    sheet.replaceSync(css)
    cache.set(css, sheet)
  }
  if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets.push(sheet)
}
