import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelDialog extends CelElement {
  static observedAttributes = ["open", "persistent", "motion"]
  private readonly dialog = document.createElement("dialog")
  private readonly closeBtn = document.createElement("button")
  private closing = false
  private closeAnim: Animation | undefined

  constructor() {
    super()
    this.dialog.part.add("base")
    this.closeBtn.type = "button"
    this.closeBtn.part.add("close")
    this.closeBtn.ariaLabel = "Close"
    this.closeBtn.innerHTML = `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>`
    const header = document.createElement("div")
    header.part.add("header")
    const titleSlot = document.createElement("slot")
    titleSlot.name = "header"
    header.append(titleSlot, this.closeBtn)
    const body = document.createElement("div")
    body.part.add("body")
    body.append(document.createElement("slot"))
    const footer = document.createElement("div")
    footer.part.add("footer")
    const footerSlot = document.createElement("slot")
    footerSlot.name = "footer"
    footer.append(footerSlot)
    this.dialog.append(header, body, footer)
    this.root.append(this.dialog)
    adoptStyles(
      this.root,
      `
      :host{display:contents}
      dialog{
        width:min(92vw,440px);padding:1.35em;border:0;
        border-radius:var(--cel-radius,24px);
        background:var(--cel-surface,#fffcfa);color:var(--cel-ink,#543d4b);
        box-shadow:0 16px 40px #543d4b26,0 4px 0 #78526514
      }
      dialog::backdrop{background:#543d4b42;backdrop-filter:blur(4px)}
      [part=header]{display:flex;align-items:center;justify-content:space-between;gap:.75em;margin-bottom:.75em;font-size:1.12em;font-weight:700}
      [part=body]{line-height:1.55;color:var(--cel-muted,#6d5563)}
      [part=footer]{display:flex;justify-content:flex-end;gap:.55em;margin-top:1.1em}
      [part=close]{
        display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;
        border-radius:999px;background:var(--cel-surface-2,#f7eaf0);color:var(--cel-muted,#7a5266);cursor:pointer;flex:none
      }
      [part=close]:focus-visible{outline:3px solid var(--cel-focus,#345be0);outline-offset:2px}
      @keyframes cel-pop{from{opacity:0;transform:scale(.9,1.06)}to{opacity:1;transform:scale(1)}}
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) dialog[open]{animation:cel-pop 260ms ${easing.elastic}}
        :host([motion=subtle]) dialog[open]{animation:cel-pop 180ms ease}
        :host(:not([motion=none])) [part=close]{transition:transform 180ms ${easing.elastic}}
        :host(:not([motion=none])) [part=close]:active{transform:scale(.86)}
      }
    `,
    )
  }

  get open() {
    return this.hasAttribute("open")
  }
  set open(val: boolean) {
    this.toggleAttribute("open", val)
  }
  show() {
    this.open = true
  }
  close() {
    this.open = false
  }

  attributeChangedCallback(name: string) {
    if (name === "open") this.sync()
  }

  private sync() {
    if (this.open) {
      this.closing = false
      this.closeAnim?.cancel()
      this.closeAnim = undefined
      if (!this.dialog.open) this.dialog.showModal()
    } else if (this.dialog.open && !this.closing) {
      const motion = this.getAttribute("motion")
      if (motion === "none" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        this.dialog.close()
        return
      }
      this.closing = true
      const subtle = motion === "subtle"
      const anim = this.dialog.animate(
        subtle
          ? [
              { opacity: 1, transform: "scale(1)" },
              { opacity: 0, transform: "scale(.95)" },
            ]
          : [
              { opacity: 1, transform: "scale(1)" },
              { offset: 0.45, opacity: 0.55, transform: "scale(1.03,.9)" },
              { opacity: 0, transform: "scale(.86,.76)" },
            ],
        { duration: subtle ? 150 : 200, easing: easing.out, fill: "forwards" },
      )
      this.closeAnim = anim
      const finish = () => {
        this.closing = false
        if (!this.open && this.dialog.open) this.dialog.close()
        anim.cancel()
        if (this.closeAnim === anim) this.closeAnim = undefined
      }
      anim.finished.then(finish, finish)
    }
  }

  protected onConnect(signal: AbortSignal) {
    this.sync()
    this.closeBtn.addEventListener("click", () => this.close(), { signal })
    this.dialog.addEventListener(
      "cancel",
      (event) => {
        event.preventDefault()
        if (!this.hasAttribute("persistent")) this.close()
      },
      { signal },
    )
    this.dialog.addEventListener(
      "close",
      () => {
        if (this.open) this.removeAttribute("open")
        this.dispatchEvent(new Event("close", { bubbles: true, composed: true }))
      },
      { signal },
    )
    this.dialog.addEventListener(
      "click",
      (event) => {
        if (event.target === this.dialog && !this.hasAttribute("persistent")) this.close()
      },
      { signal },
    )
  }
}
