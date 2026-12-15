import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelInput extends CelElement {
  static formAssociated = true
  static observedAttributes = [
    "value",
    "placeholder",
    "type",
    "disabled",
    "required",
    "readonly",
    "clearable",
    "aria-label",
    "motion",
  ]
  private readonly internals = this.attachInternals()
  private readonly input = document.createElement("input")
  private readonly clearBtn = document.createElement("button")
  private defaultValue = ""

  constructor() {
    super()
    const base = document.createElement("div")
    base.part.add("base")
    const prefix = document.createElement("slot")
    prefix.name = "prefix"
    const suffix = document.createElement("slot")
    suffix.name = "suffix"
    this.input.part.add("input")
    this.clearBtn.type = "button"
    this.clearBtn.part.add("clear")
    this.clearBtn.ariaLabel = "Clear"
    this.clearBtn.hidden = true
    this.clearBtn.innerHTML = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>`
    base.append(prefix, this.input, this.clearBtn, suffix)
    this.root.append(base)
    adoptStyles(
      this.root,
      `
      :host{display:inline-block;width:min(100%,260px);vertical-align:middle}
      :host([hidden]){display:none}
      [part=base]{
        display:flex;align-items:center;gap:.45em;min-height:44px;padding:0 .85em;
        border-radius:var(--cel-radius,16px);
        background:var(--cel-surface,#fffcfa);color:var(--cel-ink,#543d4b);
        box-shadow:inset 0 0 0 1.5px var(--cel-border,#eadce3),0 3px 0 #78526512;
        box-sizing:border-box
      }
      [part=base]:focus-within{
        box-shadow:inset 0 0 0 2px var(--cel-accent,#f47a9e),0 0 0 4px #f47a9e2b
      }
      :host([disabled]) [part=base]{opacity:.48;cursor:not-allowed}
      input{
        flex:1;min-width:0;border:0;outline:0;background:none;color:inherit;
        font:inherit;padding:.55em 0
      }
      input::placeholder{color:var(--cel-muted,#9a8290)}
      [part=clear]{
        display:grid;place-items:center;width:24px;height:24px;padding:0;border:0;
        border-radius:999px;background:var(--cel-surface-2,#f5e6ed);color:var(--cel-muted,#8e5870);cursor:pointer;flex:none
      }
      [part=clear][hidden]{display:none}
      [part=clear]:focus-visible{outline:2px solid var(--cel-focus,#345be0);outline-offset:2px}
      slot[name]::slotted(*){display:inline-flex;align-items:center;color:var(--cel-muted,#9a8290);flex:none}
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) [part=base]{transition:transform 220ms ${easing.elastic},box-shadow 180ms ease}
        :host(:not([motion=none])) [part=base]:focus-within{transform:scale(1.018,.985)}
        :host([motion=subtle]) [part=base]:focus-within{transform:scale(1.008,.994)}
        :host(:not([motion=none])) [part=clear]{transition:transform 180ms ${easing.elastic}}
        :host(:not([motion=none])) [part=clear]:active{transform:scale(.82)}
      }
    `,
    )
  }

  get value() {
    return this.input.value
  }
  set value(val: string) {
    this.input.value = val
    this.sync()
  }
  get disabled() {
    return this.hasAttribute("disabled")
  }
  set disabled(val: boolean) {
    this.toggleAttribute("disabled", val)
  }
  override focus(options?: FocusOptions) {
    this.input.focus(options)
  }
  formDisabledCallback(disabled: boolean) {
    this.input.disabled = disabled
    this.clearBtn.disabled = disabled
  }
  formResetCallback() {
    this.value = this.defaultValue
  }
  attributeChangedCallback(name: string, _old: string | null, val: string | null) {
    if (name === "value") {
      if (this.input.value !== (val ?? "")) this.input.value = val ?? ""
    } else if (name === "placeholder") this.input.placeholder = val ?? ""
    else if (name === "type") this.input.type = val ?? "text"
    else if (name === "disabled") {
      this.input.disabled = this.disabled
      this.clearBtn.disabled = this.disabled
    } else if (name === "required") this.input.required = this.hasAttribute("required")
    else if (name === "readonly") this.input.readOnly = this.hasAttribute("readonly")
    else if (name === "aria-label") this.input.ariaLabel = val
    this.sync()
  }

  private sync() {
    const val = this.input.value
    this.internals.setFormValue(val)
    if (this.hasAttribute("required") && !val) {
      this.internals.setValidity({ valueMissing: true }, "Please fill out this field.", this.input)
    } else {
      this.internals.setValidity({})
    }
    this.clearBtn.hidden = !this.hasAttribute("clearable") || !val || this.disabled
  }

  protected onConnect(signal: AbortSignal) {
    this.defaultValue = this.getAttribute("value") ?? ""
    this.sync()
    this.input.addEventListener(
      "input",
      () => {
        this.sync()
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
      },
      { signal },
    )
    this.input.addEventListener(
      "change",
      () => {
        this.sync()
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }))
      },
      { signal },
    )
    this.clearBtn.addEventListener(
      "click",
      () => {
        this.value = ""
        this.input.focus()
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }))
      },
      { signal },
    )
  }
}
