import { CelControl } from "./control"
export abstract class CelToggle extends CelControl {
  static override observedAttributes = [
    ...CelControl.observedAttributes,
    "checked",
    "value",
    "required",
  ]
  #checked = false
  #dirty = false
  get checked() {
    return this.#checked
  }
  set checked(value: boolean) {
    this.#dirty = true
    this.#checked = Boolean(value)
    this.sync()
  }
  get value() {
    return this.getAttribute("value") ?? "on"
  }
  set value(value: string) {
    this.setAttribute("value", value)
  }
  get required() {
    return this.hasAttribute("required")
  }
  set required(value: boolean) {
    this.toggleAttribute("required", value)
  }
  override attributeChangedCallback(name: string) {
    super.attributeChangedCallback(name)
    if (name === "checked" && !this.#dirty) this.#checked = this.hasAttribute("checked")
    this.sync()
  }
  formResetCallback() {
    this.#dirty = false
    this.#checked = this.hasAttribute("checked")
    this.sync()
  }
  formStateRestoreCallback(state: string) {
    this.checked = state === "1"
  }
  private sync() {
    this.control.setAttribute("aria-checked", String(this.checked))
    this.control.setAttribute("aria-required", String(this.required))
    this.internals.setFormValue(this.checked ? this.value : null, this.checked ? "1" : "0")
    if (this.required && !this.checked)
      this.internals.setValidity({ valueMissing: true }, "Please select this option.", this.control)
    else this.internals.setValidity({})
  }
  protected abstract feedback(signal: AbortSignal): void
  protected onConnect(signal: AbortSignal) {
    this.sync()
    this.control.addEventListener(
      "click",
      () => {
        this.checked = !this.checked
        this.feedback(signal)
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
        this.dispatchEvent(new Event("change", { bubbles: true }))
      },
      { signal },
    )
  }
}
