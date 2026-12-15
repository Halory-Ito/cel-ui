import { CelElement } from "./element"
import { adoptStyles } from "./styles"
export abstract class CelField extends CelElement {
  static formAssociated = true
  static observedAttributes = [
    "value",
    "disabled",
    "required",
    "aria-label",
    "min",
    "max",
    "step",
    "rows",
    "placeholder",
    "maxlength",
    "minlength",
    "readonly",
  ]
  private internals = this.attachInternals()
  private dirty = false
  private blocked = false
  protected constructor(
    private control: HTMLInputElement | HTMLTextAreaElement,
    css: string,
  ) {
    super()
    control.part.add("base")
    this.root.append(control)
    adoptStyles(
      this.root,
      `:host{display:inline-block;width:16rem;max-width:100%}
 [part=base]{box-sizing:border-box;width:100%;font:inherit;color:var(--cel-ink,#543d4b);accent-color:var(--cel-accent,#74cfc6)}
 :focus-visible{outline:3px solid var(--cel-focus,#345be0);outline-offset:3px}
 :disabled{opacity:.5;cursor:not-allowed}
 ${css}`,
    )
  }
  get disabled() {
    return this.blocked || this.hasAttribute("disabled")
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value)
  }
  get value() {
    return this.control.value
  }
  set value(value: string) {
    this.dirty = true
    this.control.value = value
    this.sync()
  }
  focus(options?: FocusOptions) {
    this.control.focus(options)
  }
  formResetCallback() {
    this.dirty = false
    this.sync()
  }
  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled
    this.sync()
  }
  attributeChangedCallback() {
    this.sync()
  }
  private sync() {
    for (const key of CelField.observedAttributes) {
      if (key === "value" || key === "disabled") continue
      const attr = this.getAttribute(key)
      if (attr === null) this.control.removeAttribute(key)
      else this.control.setAttribute(key, attr)
    }
    this.control.disabled = this.disabled
    if (!this.dirty) {
      const initial = this.getAttribute("value")
      if (this.control instanceof HTMLInputElement) {
        this.control.value = initial ?? ""
      } else this.control.value = initial ?? this.textContent ?? ""
    }
    this.internals.setFormValue(this.value)
    const c = this.control
    this.internals.setValidity(c.validity.valid ? {} : c.validity, c.validationMessage, c)
  }
  protected onConnect(signal: AbortSignal) {
    this.sync()
    this.control.addEventListener(
      "input",
      () => {
        this.dirty = true
        this.sync()
      },
      { signal },
    )
    this.control.addEventListener(
      "change",
      () => {
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }))
      },
      { signal },
    )
  }
}
