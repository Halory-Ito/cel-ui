import { CelElement } from "./element"
import { adoptStyles } from "./styles"
export abstract class CelChoice extends CelElement {
  static formAssociated = true
  static observedAttributes = ["value", "disabled", "required"]
  private internals = this.attachInternals()
  private selected: string | null = null
  private blocked = false
  protected constructor(
    private selector: string,
    css: string,
  ) {
    super()
    this.root.innerHTML = '<div part="base"><slot></slot></div>'
    adoptStyles(
      this.root,
      `:host{display:inline-flex;max-width:100%}
 div{display:flex;flex-wrap:wrap;gap:.35em;color:var(--cel-ink,#543d4b)}
 ::slotted(*){display:inline-flex;align-items:center;gap:.45em;padding:.5em .8em;cursor:pointer;font:inherit;color:inherit}
 ::slotted([aria-disabled=true]){opacity:.5;cursor:not-allowed}
 ::slotted(:focus-visible){outline:3px solid var(--cel-focus,#345be0);outline-offset:2px}
 ${css}`,
    )
  }
  private get items() {
    return Array.from(this.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.matches(this.selector),
    )
  }
  private get enabled() {
    return this.items.filter((el) => !el.hasAttribute("disabled"))
  }
  get disabled() {
    return this.blocked || this.hasAttribute("disabled")
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value)
  }
  get value() {
    return (
      this.selected ??
      this.getAttribute("value") ??
      this.items.find((el) => el.hasAttribute("checked"))?.getAttribute("value") ??
      ""
    )
  }
  set value(v: string) {
    this.selected = v
    this.sync()
  }
  formResetCallback() {
    this.selected = null
    this.sync()
  }
  formDisabledCallback(v: boolean) {
    this.blocked = v
    this.sync()
  }
  attributeChangedCallback(name: string) {
    if (name === "value") this.selected = null
    this.sync()
  }
  private sync() {
    const value = this.value
    const active = this.items.find((el) => el.getAttribute("value") === value)
    const tab = this.enabled.find((el) => el === active) ?? this.enabled[0]
    for (const el of this.items) {
      el.role = "radio"
      el.ariaChecked = String(el === active)
      el.ariaDisabled = String(this.disabled || el.hasAttribute("disabled"))
      el.tabIndex = !this.disabled && el === tab ? 0 : -1
    }
    const valid = active && !active.hasAttribute("disabled")
    this.internals.setFormValue(valid ? value : null)
    this.internals.setValidity(
      !valid && this.hasAttribute("required") ? { valueMissing: true } : {},
      "Choose an option",
    )
  }
  protected onConnect(signal: AbortSignal) {
    this.internals.role = "radiogroup"
    this.sync()
    const observer = new MutationObserver(() => this.sync())
    observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["value", "disabled", "checked"],
    })
    signal.addEventListener("abort", () => observer.disconnect())
    const choose = (el?: HTMLElement) => {
      if (!el || this.disabled || !this.enabled.includes(el)) return
      el.focus()
      const next = el.getAttribute("value") ?? ""
      if (next === this.value) return
      this.value = next
      for (const type of ["input", "change"])
        this.dispatchEvent(new Event(type, { bubbles: true, composed: true }))
    }
    this.addEventListener(
      "click",
      (e) => {
        const item = this.items.find((el) => e.composedPath().includes(el))
        if (item) {
          e.preventDefault()
          choose(item)
        }
      },
      { signal },
    )
    this.addEventListener(
      "keydown",
      (e) => {
        const list = this.enabled
        const index = list.indexOf(e.target as HTMLElement)
        if (index < 0) return
        let next = index
        switch (e.key) {
          case "ArrowUp":
          case "ArrowLeft":
            next--
            break
          case "ArrowDown":
          case "ArrowRight":
            next++
            break
          case "Home":
            next = 0
            break
          case "End":
            next = list.length - 1
            break
          case " ":
            break
          default:
            return
        }
        e.preventDefault()
        choose(list[(next + list.length) % list.length])
      },
      { signal },
    )
  }
}
