import { CelElement } from "./element"
import { adoptStyles } from "./styles"
import { stop } from "../motion/animate"

export abstract class CelControl extends CelElement {
  static formAssociated = true
  static observedAttributes = ["disabled", "aria-label", "aria-haspopup", "aria-expanded", "motion"]
  protected readonly internals = this.attachInternals()
  protected readonly control = document.createElement("button")
  protected readonly face = document.createElement("span")
  protected get intensity() {
    switch (this.getAttribute("motion")) {
      case "none":
        return 0
      case "subtle":
        return 0.3
      default:
        return 1
    }
  }
  constructor() {
    super()
    this.control.type = "button"
    this.control.part.add("base")
    this.face.part.add("face")
    this.control.append(this.face, document.createElement("slot"))
    this.root.append(this.control)
    adoptStyles(
      this.root,
      `
      :host{display:inline-block;vertical-align:middle}
      :host([hidden]){display:none}
      button{display:inline-flex;align-items:center;justify-content:center;gap:.55em;min-height:44px;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation}
      button:disabled{opacity:.45;cursor:not-allowed}
      button:focus-visible{outline:3px solid var(--cel-focus,#345be0);outline-offset:5px}
      span{display:grid;place-items:center;box-sizing:border-box}
    `,
    )
  }
  get disabled() {
    return this.hasAttribute("disabled")
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value)
  }
  override focus(options?: FocusOptions) {
    this.control.focus(options)
  }
  override click() {
    this.control.click()
  }
  formDisabledCallback(disabled: boolean) {
    this.control.disabled = disabled
  }
  attributeChangedCallback(name: string) {
    if (name === "aria-label") this.control.ariaLabel = this.ariaLabel
    if (name === "aria-haspopup") this.control.ariaHasPopup = this.ariaHasPopup
    if (name === "aria-expanded") this.control.ariaExpanded = this.ariaExpanded
    if (name === "motion" && !this.intensity) {
      stop(this.face)
      this.face.querySelectorAll("*").forEach(stop)
    }
  }
}
