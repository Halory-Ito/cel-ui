import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelTooltip extends CelElement {
  static observedAttributes = ["content", "placement", "open", "motion"]
  private readonly tip = document.createElement("span")

  constructor() {
    super()
    this.tip.part.add("base")
    this.tip.role = "tooltip"
    this.root.append(document.createElement("slot"), this.tip)
    adoptStyles(
      this.root,
      `
      :host{position:relative;display:inline-flex;align-items:center}
      :host([hidden]){display:none}
      [part=base]{
        position:absolute;left:50%;bottom:calc(100% + 8px);z-index:20;
        padding:.38em .75em;border-radius:12px;white-space:nowrap;pointer-events:none;
        background:var(--cel-tooltip-bg,#543d4b);color:var(--cel-tooltip-ink,#fffcfa);
        font-size:.82em;font-weight:600;line-height:1.3;
        box-shadow:0 6px 16px #543d4b26;
        opacity:0;transform:translateX(-50%) translateY(4px) scale(.88)
      }
      :host([placement=bottom]) [part=base]{
        bottom:auto;top:calc(100% + 8px);
        transform:translateX(-50%) translateY(-4px) scale(.88)
      }
      :host([open]) [part=base]{
        opacity:1;transform:translateX(-50%) translateY(0) scale(1)
      }
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) [part=base]{
          transition:transform 220ms ${easing.elastic},opacity 140ms ease
        }
        :host([motion=subtle]) [part=base]{
          transition:transform 160ms ease,opacity 140ms ease
        }
      }
    `,
    )
  }

  get content() {
    return this.getAttribute("content") ?? ""
  }
  set content(val: string) {
    this.setAttribute("content", val)
  }
  get open() {
    return this.hasAttribute("open")
  }
  set open(val: boolean) {
    this.toggleAttribute("open", val)
  }

  attributeChangedCallback(name: string, _old: string | null, val: string | null) {
    if (name === "content") this.tip.textContent = val ?? ""
  }

  protected onConnect(signal: AbortSignal) {
    this.tip.textContent = this.content
    const show = () => {
      if (this.content) this.open = true
    }
    const hide = () => {
      this.open = false
    }
    this.addEventListener("mouseenter", show, { signal })
    this.addEventListener("mouseleave", hide, { signal })
    this.addEventListener("focusin", show, { signal })
    this.addEventListener("focusout", hide, { signal })
    this.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") hide()
      },
      { signal },
    )
  }
}
