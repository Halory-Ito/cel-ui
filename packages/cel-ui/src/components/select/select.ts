import type { CelOption } from "./option"
import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelSelect extends CelElement {
  static formAssociated = true
  static observedAttributes = ["aria-label", "required", "value", "placeholder"]
  #internals = this.attachInternals()
  #field: HTMLButtonElement
  #menu: HTMLDivElement
  #chosen: string | undefined
  #active = -1
  #initialHighlight = -1
  #items: (CelOption | HTMLOptionElement)[] = []
  constructor() {
    super()
    this.root.innerHTML =
      '<button type=button part=base role=combobox aria-expanded=false aria-controls=list popovertarget=list><span></span><svg part=indicator aria-hidden=true width=16 height=16><path d="M2 6 4 4 8 8 12 4 14 6 8 12Z" fill="currentColor"/></svg></button><div id=list role=listbox part=listbox popover></div>'
    this.#field = this.root.querySelector("button")!
    this.#menu = this.root.querySelector("div")!
    adoptStyles(
      this.root,
      `
      :host{display:inline-grid;vertical-align:middle;max-width:100%;color:var(--cel-ink,#543d4b)}
      :host([hidden]){display:none}
      button,#list{background:var(--cel-surface,#fffdfa);color:inherit;font:inherit;border:1px solid #74536224;border-radius:var(--cel-radius,16px)}
      button{position:relative;min-width:0;min-height:46px;padding-inline:1em 2.5em;cursor:pointer;text-align:start;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      button:focus-visible{outline:3px solid var(--cel-focus,#345be0);outline-offset:5px}
      button:disabled,[aria-disabled=true]{opacity:.45;cursor:not-allowed}
      svg{position:absolute;inset-inline-end:1em;inset-block:0;margin:auto}
      [aria-expanded=true] svg{transform:rotate(180deg)}
      #list{inset:auto;margin:0;padding:5px;box-shadow:0 8px 20px #7852650d}
      [role=option]{padding:9px 12px;border-radius:11px;cursor:pointer;overflow-wrap:anywhere}
      [aria-selected=true]:before{content:"✓ ";float:right}
      [data-active]{background:var(--cel-accent,#ffe4ee)}
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) svg{transition:transform 220ms ${easing.elastic}}
        :host(:not([motion=none])) #list:popover-open{animation:open 200ms ${easing.elastic}}
        :host(:not([motion=none]):not([motion=subtle])) [role=option]{animation:appear 150ms ${easing.out} var(--delay) backwards}
      }
      @keyframes open{from{opacity:0;scale:.98 .92}}
      @keyframes appear{from{opacity:0;translate:0 -3px}}
    `,
    )
  }
  get value() {
    return this.#chosen ?? this.getAttribute("value") ?? this.#defaultValue
  }
  #firstEnabled() {
    return this.#items.findIndex((el) => !el.hasAttribute("disabled"))
  }
  get #defaultValue() {
    const item =
      this.#items.find((el) => el.hasAttribute("selected")) ??
      (this.hasAttribute("placeholder") ? undefined : this.#items[this.#firstEnabled()])
    return item ? this.#key(item) : ""
  }
  set value(v: string) {
    this.#chosen = String(v)
    this.#sync()
  }
  get disabled() {
    return this.hasAttribute("disabled")
  }
  set disabled(v: boolean) {
    this.toggleAttribute("disabled", v)
  }
  get required() {
    return this.hasAttribute("required")
  }
  set required(v: boolean) {
    this.toggleAttribute("required", v)
  }
  override focus(options?: FocusOptions) {
    this.#field.focus(options)
  }
  formDisabledCallback(v: boolean) {
    this.#field.disabled = v
    if (v) this.#menu.hidePopover()
  }
  formResetCallback() {
    this.#chosen = undefined
    this.#sync()
  }
  formStateRestoreCallback(v: string) {
    this.value = v
  }
  attributeChangedCallback() {
    this.#sync()
  }
  #refresh() {
    this.#items = Array.from(
      this.querySelectorAll<CelOption | HTMLOptionElement>(":scope > :is(option,cel-option)"),
    )
    this.#menu.replaceChildren(
      ...this.#items.map((el, i) => {
        const row = document.createElement("div")
        row.id = "item" + i
        row.role = "option"
        row.part.add("option")
        row.textContent = el.getAttribute("label") ?? el.textContent
        row.ariaDisabled = String(el.hasAttribute("disabled"))
        row.style.setProperty("--delay", Math.min(i, 5) * 18 + "ms")
        row.onpointerenter = () => this.#highlight(i)
        row.onclick = () => this.#commit(i)
        return row
      }),
    )
    this.#sync()
  }

  #key(el: HTMLElement) {
    return el.getAttribute("value") ?? el.textContent.trim()
  }
  #sync() {
    const b = this.#field
    b.ariaLabel = this.#menu.ariaLabel = this.ariaLabel
    b.ariaRequired = String(this.required)
    const value = this.value
    const selected = this.#items.findIndex((el) => this.#key(el) === value)
    this.#items.forEach((_, i) => (this.#menu.children[i]!.ariaSelected = String(i === selected)))
    b.firstElementChild!.textContent =
      this.#menu.children[selected]?.textContent ?? this.getAttribute("placeholder") ?? "Select"
    const valid = selected >= 0 && !this.#items[selected]!.hasAttribute("disabled")
    this.#initialHighlight = valid ? selected : this.#firstEnabled()
    this.#internals.setFormValue(valid ? value : null)
    if (this.required && (!valid || !value))
      this.#internals.setValidity({ valueMissing: true }, "Please select an option.", b)
    else this.#internals.setValidity({})
    if (this.#menu.matches(":popover-open")) this.#highlight(this.#initialHighlight)
  }
  #highlight(i: number) {
    if (!this.#items[i] || this.#items[i]!.hasAttribute("disabled")) return
    this.#menu.children[this.#active]?.removeAttribute("data-active")
    this.#active = i
    const row = this.#menu.children[i]!
    row.setAttribute("data-active", "")
    this.#field.setAttribute("aria-activedescendant", row.id)
    queueMicrotask(() => row.scrollIntoView({ block: "nearest" }))
  }
  #commit(i: number) {
    const el = this.#items[i]
    if (!el || el.hasAttribute("disabled")) return
    this.#menu.hidePopover()
    this.focus()
    const value = this.#key(el)
    if (this.value === value) return
    this.value = value
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
    this.dispatchEvent(new Event("change", { bubbles: true }))
  }
  protected onConnect(signal: AbortSignal) {
    this.#refresh()
    const observer = new MutationObserver(() => this.#refresh())
    observer.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
      attributeFilter: ["selected", "label", "disabled", "value"],
    })
    signal.addEventListener("abort", () => observer.disconnect(), { once: true })
    const b = this.#field,
      m = this.#menu
    m.addEventListener(
      "beforetoggle",
      (event) => {
        const open = (event as ToggleEvent).newState === "open"
        b.ariaExpanded = String(open)
        if (!open) {
          b.removeAttribute("aria-activedescendant")
          return
        }
        const { top, bottom, left, width } = b.getBoundingClientRect()
        const below = innerHeight - bottom
        const above = below < 210 && top > below
        const w = Math.min(innerWidth - 16, Math.max(160, width))
        m.style.cssText = `width:${w}px;left:${Math.max(8, Math.min(left, innerWidth - w - 8))}px;${above ? "bottom" : "top"}:${(above ? innerHeight - top : bottom) + 7}px;max-height:${Math.min(300, (above ? top : below) - 16)}px`
        this.#highlight(this.#initialHighlight)
      },
      { signal },
    )
    b.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Tab") {
          m.hidePopover()
          return
        }
        if (e.key === "Enter" || e.key === " ") {
          if (m.matches(":popover-open")) {
            e.preventDefault()
            this.#commit(this.#active)
          }
          return
        }
        const step = e.key === "ArrowUp" || e.key === "End" ? -1 : 1
        const edge = e.key === "Home" || e.key === "End"
        if (!edge && !["ArrowDown", "ArrowUp"].includes(e.key)) return
        e.preventDefault()
        const open = m.matches(":popover-open")
        if (!open) m.showPopover()
        if (!open && !edge) return
        let i = edge ? (step > 0 ? -1 : this.#items.length) : this.#active
        do {
          i += step
        } while (this.#items[i]?.hasAttribute("disabled"))
        this.#highlight(i)
      },
      { signal },
    )
    for (const type of ["scroll", "resize"])
      window.addEventListener(type, () => m.hidePopover(), { signal })
  }
}
