import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
export class CelDrawer extends CelElement {
  static observedAttributes = ["open", "aria-label"]
  private panel = document.createElement("dialog")
  constructor() {
    super()
    this.panel.part.add("base")
    this.panel.innerHTML =
      '<header><slot name="header"></slot><button type="button" part="close" aria-label="Close">×</button></header><slot></slot>'
    this.root.innerHTML = '<slot name="trigger"></slot>'
    this.root.append(this.panel)
    adoptStyles(
      this.root,
      `dialog{box-sizing:border-box;margin:0 0 0 auto;height:100dvh;max-height:100%;width:min(26rem,92vw);padding:1.5rem;border:0;border-radius:24px 0 0 24px;background:var(--cel-surface,#fffcfa);color:var(--cel-ink,#543d4b);box-shadow:0 0 40px #543d4b22}
 :host([side=left]) dialog{margin:0 auto 0 0;border-radius:0 24px 24px 0;--from:-100%}
 dialog::backdrop{background:#543d4b42}
 header{display:flex;align-items:center;justify-content:space-between;font-weight:bold;margin-bottom:1em}
 button{border:0;border-radius:50%;background:var(--cel-surface-2,#f7eaf0);color:inherit;width:2rem;height:2rem;cursor:pointer;font-size:1.3em}
 @keyframes slide{from{translate:var(--from,100%)}}
 @media(prefers-reduced-motion:no-preference){:host(:not([motion=none])) dialog[open]{animation:slide .28s cubic-bezier(.2,.9,.35,1.04)}}`,
    )
  }
  get open() {
    return this.hasAttribute("open")
  }
  set open(value: boolean) {
    this.toggleAttribute("open", value)
  }
  show() {
    this.open = true
  }
  close() {
    this.open = false
  }
  attributeChangedCallback() {
    this.panel.ariaLabel = this.getAttribute("aria-label") ?? "Drawer"
    if (!this.isConnected) return
    if (this.open && !this.panel.open) this.panel.showModal()
    else if (!this.open && this.panel.open) this.panel.close()
  }
  protected onConnect(signal: AbortSignal) {
    this.root.querySelector("slot")?.addEventListener("click", () => this.show(), { signal })
    this.panel.querySelector("button")?.addEventListener("click", () => this.close(), { signal })
    this.panel.addEventListener(
      "close",
      () => {
        if (!this.panel.open) {
          this.open = false
          this.dispatchEvent(new Event("close", { bubbles: true }))
        }
      },
      { signal },
    )
    this.panel.addEventListener(
      "click",
      (e) => {
        const rect = this.panel.getBoundingClientRect()
        if (e.target === this.panel && (e.clientX < rect.left || e.clientX > rect.right))
          this.close()
      },
      { signal },
    )
    signal.addEventListener("abort", () => this.panel.close())
    this.attributeChangedCallback()
  }
}
