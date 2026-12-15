export class CelOption extends HTMLElement {
  get value() {
    return this.getAttribute("value") ?? this.textContent.trim()
  }
  set value(value: string) {
    this.setAttribute("value", value)
  }
  get disabled() {
    return this.hasAttribute("disabled")
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value)
  }
  get selected() {
    return this.hasAttribute("selected")
  }
  set selected(value: boolean) {
    this.toggleAttribute("selected", value)
  }
}
