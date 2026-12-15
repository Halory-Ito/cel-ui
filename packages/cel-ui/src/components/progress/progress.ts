import { adoptStyles } from "../../core/styles"
export class CelProgress extends HTMLElement {
  static observedAttributes = ["value", "max"]
  private bar = document.createElement("div")
  private internals = this.attachInternals()
  constructor() {
    super()
    const root = this.attachShadow({ mode: "open" })
    this.bar.part.add("base")
    root.append(this.bar)
    this.internals.role = "progressbar"
    this.internals.ariaValueMin = "0"
    adoptStyles(
      root,
      `:host{display:inline-block;width:16rem;max-width:100%;overflow:hidden;border-radius:1em;background:var(--cel-track,#ede2e8)}
 div{height:.75em;background:var(--cel-accent,#74cfc6);border-radius:inherit}
 @media(prefers-reduced-motion:no-preference){:host(:not([motion=none])) div{transition:width .35s cubic-bezier(.22,.8,.25,1)}}`,
    )
    this.attributeChangedCallback()
  }
  get max() {
    const n = Number(this.getAttribute("max"))
    return Number.isFinite(n) && n > 0 ? n : 100
  }
  set max(n: number) {
    this.setAttribute("max", String(n))
  }
  get value() {
    return Math.min(this.max, Math.max(0, Number(this.getAttribute("value")) || 0))
  }
  set value(n: number) {
    this.setAttribute("value", String(n))
  }
  attributeChangedCallback() {
    this.bar.style.width = (this.value / this.max) * 100 + "%"
    this.internals.ariaValueMax = String(this.max)
    this.internals.ariaValueNow = String(this.value)
  }
}
