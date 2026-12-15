import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelToast extends CelElement {
  static observedAttributes = ["open", "duration", "motion"]
  private readonly base = document.createElement("div")
  private readonly msg = document.createElement("span")
  private timer: number | undefined

  constructor() {
    super()
    this.base.part.add("base")
    this.base.role = "status"
    this.base.ariaLive = "polite"
    const slot = document.createElement("slot")
    this.msg.part.add("message")
    this.msg.append(slot)
    const close = document.createElement("button")
    close.type = "button"
    close.part.add("close")
    close.ariaLabel = "Dismiss"
    close.innerHTML = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>`
    close.addEventListener("click", () => this.close())
    this.base.append(this.msg, close)
    this.root.append(this.base)
    adoptStyles(
      this.root,
      `
      :host{position:fixed;right:20px;bottom:20px;z-index:40;pointer-events:none}
      :host([hidden]){display:none}
      [part=base]{
        display:inline-flex;align-items:center;gap:.65em;
        padding:.7em 1em;border-radius:18px;
        background:var(--cel-surface,#fffcfa);color:var(--cel-ink,#543d4b);
        border:1.5px solid var(--cel-border,#eadce3);
        box-shadow:0 12px 28px #543d4b22,0 3px 0 #78526512;
        font-weight:700;font-size:.92em;
        opacity:0;transform:translate(16px,26px) rotate(4deg) scale(.9,1.06);
        pointer-events:none
      }
      :host([open]) [part=base]{
        opacity:1;transform:translate(0,0) rotate(0) scale(1);
        pointer-events:auto
      }
      [part=close]{
        display:grid;place-items:center;width:24px;height:24px;padding:0;border:0;
        border-radius:999px;background:var(--cel-surface-2,#f5eaf0);
        color:var(--cel-muted,#8a6f7f);cursor:pointer;flex:none
      }
      @keyframes cel-toast-arc{
        0%{opacity:0;transform:translate(18px,28px) rotate(4deg) scale(.9,1.08)}
        55%{opacity:1;transform:translate(-3px,-6px) rotate(-1.5deg) scale(1.03,.96)}
        100%{opacity:1;transform:translate(0,0) rotate(0) scale(1)}
      }
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) [part=base]{
          transition:transform 200ms ${easing.out},opacity 180ms ease
        }
        :host([open]:not([motion=none]):not([motion=subtle])) [part=base]{
          animation:cel-toast-arc 300ms ${easing.elastic}
        }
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
  show(text?: string) {
    if (text !== undefined) this.textContent = text
    this.open = true
  }
  close() {
    this.open = false
  }

  attributeChangedCallback(name: string) {
    if (name === "open" || name === "duration") this.schedule()
  }

  private schedule() {
    clearTimeout(this.timer)
    this.timer = undefined
    if (!this.open) return
    const ms = Number(this.getAttribute("duration") ?? 2600)
    if (ms > 0) this.timer = window.setTimeout(() => this.close(), ms)
  }

  protected onConnect(signal: AbortSignal) {
    this.schedule()
    signal.addEventListener("abort", () => clearTimeout(this.timer))
  }
}
