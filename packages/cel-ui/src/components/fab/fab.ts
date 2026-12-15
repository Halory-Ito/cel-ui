import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelFab extends CelElement {
  static observedAttributes = ["open", "radius", "start-angle", "end-angle", "motion"]
  private readonly trigger = document.createElement("button")
  private readonly slotEl = document.createElement("slot")

  constructor() {
    super()
    this.trigger.type = "button"
    this.trigger.part.add("base")
    this.trigger.ariaLabel = "Toggle actions"
    this.trigger.innerHTML = `<svg part="icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`
    const items = document.createElement("div")
    items.part.add("items")
    items.append(this.slotEl)
    this.root.append(items, this.trigger)
    adoptStyles(
      this.root,
      `
      :host{position:relative;display:inline-grid;place-items:center;width:52px;height:52px}
      :host([hidden]){display:none}
      [part=base]{
        position:relative;z-index:2;display:grid;place-items:center;
        width:52px;height:52px;padding:0;border:0;border-radius:50%;
        background:var(--cel-accent,#ffabc1);color:var(--cel-accent-ink,#662d49);
        box-shadow:inset 0 3px 3px #ffffff80,0 4px 0 #aa476333,0 8px 16px #a0365a1a;
        cursor:pointer
      }
      [part=base]:focus-visible{outline:3px solid var(--cel-focus,#345be0);outline-offset:4px}
      :host([open]) [part=icon]{transform:rotate(45deg)}
      [part=items]{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
      slot::slotted(*){
        position:absolute !important;
        opacity:0;pointer-events:none;
        transform:translate(0,0) scale(.5)
      }
      :host([open]) slot::slotted(*){
        opacity:1;pointer-events:auto;
        transform:translate(var(--cel-arc-x,0px),var(--cel-arc-y,0px)) scale(1)
      }
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) [part=base]{transition:transform 220ms ${easing.elastic}}
        :host(:not([motion=none])) [part=base]:active{transform:scale(1.06,.92)}
        :host(:not([motion=none])) [part=icon]{transition:transform 260ms ${easing.elastic}}
        :host(:not([motion=none])) slot::slotted(*){
          transition:transform 280ms ${easing.elastic} var(--cel-arc-delay,0ms),opacity 180ms ease var(--cel-arc-delay,0ms)
        }
        :host([motion=subtle]) slot::slotted(*){
          transition:transform 180ms ease,opacity 150ms ease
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

  attributeChangedCallback() {
    this.layout()
  }

  private layout() {
    this.trigger.ariaExpanded = String(this.open)
    const radius = Number(this.getAttribute("radius") ?? 72)
    const start = Number(this.getAttribute("start-angle") ?? -150)
    const end = Number(this.getAttribute("end-angle") ?? -30)
    const els = this.slotEl
      .assignedElements({ flatten: true })
      .filter((el): el is HTMLElement => el instanceof HTMLElement)
    const count = els.length
    els.forEach((el, i) => {
      const ratio = count > 1 ? i / (count - 1) : 0.5
      const rad = ((start + (end - start) * ratio) * Math.PI) / 180
      el.style.setProperty("--cel-arc-x", `${(Math.cos(rad) * radius).toFixed(1)}px`)
      el.style.setProperty("--cel-arc-y", `${(Math.sin(rad) * radius).toFixed(1)}px`)
      el.style.setProperty("--cel-arc-delay", `${i * 35}ms`)
    })
  }

  protected onConnect(signal: AbortSignal) {
    this.slotEl.addEventListener("slotchange", () => this.layout(), { signal })
    this.trigger.addEventListener(
      "click",
      () => {
        this.open = !this.open
        this.dispatchEvent(new Event("toggle", { bubbles: true, composed: true }))
      },
      { signal },
    )
    document.addEventListener(
      "click",
      (event) => {
        if (this.open && !event.composedPath().includes(this)) this.open = false
      },
      { signal },
    )
    this.layout()
  }
}
