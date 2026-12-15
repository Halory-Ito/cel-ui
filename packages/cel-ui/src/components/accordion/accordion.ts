import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"
import { squash } from "../../motion"

export class CelAccordion extends CelElement {
  static observedAttributes = ["open", "disabled", "motion"]
  private readonly base = document.createElement("div")
  private readonly trigger = document.createElement("button")
  private readonly panel = document.createElement("div")

  constructor() {
    super()
    this.trigger.type = "button"
    this.trigger.part.add("trigger")
    this.trigger.innerHTML = `<span part="summary"><slot name="summary"></slot></span><svg part="icon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>`
    this.panel.part.add("panel")
    this.panel.innerHTML = `<div part="content"><slot></slot></div>`
    this.base.part.add("base")
    this.base.append(this.trigger, this.panel)
    this.root.append(this.base)
    adoptStyles(
      this.root,
      `
      :host{display:block;min-width:0}
      :host([hidden]){display:none}
      [part=base]{
        border-radius:var(--cel-radius,18px);
        background:var(--cel-surface,#fffcfa);color:var(--cel-ink,#543d4b);
        box-shadow:0 3px 0 #78526512,0 6px 16px #7852650a;overflow:hidden
      }
      [part=trigger]{
        display:flex;align-items:center;justify-content:space-between;gap:.75em;
        width:100%;min-height:48px;padding:.75em 1.1em;border:0;background:none;
        color:inherit;font:inherit;font-weight:700;text-align:left;cursor:pointer
      }
      [part=trigger]:disabled{opacity:.45;cursor:not-allowed}
      [part=trigger]:focus-visible{outline:3px solid var(--cel-focus,#345be0);outline-offset:-3px;border-radius:inherit}
      [part=icon]{flex:none;color:var(--cel-muted,#9a7b8c)}
      [part=panel]{display:grid;grid-template-rows:0fr}
      :host([open]) [part=panel]{grid-template-rows:1fr}
      :host([open]) [part=icon]{transform:rotate(180deg)}
      [part=content]{overflow:hidden}
      [part=content]>slot{display:block;padding:0 1.1em 1em;color:var(--cel-muted,#725a67);line-height:1.55;opacity:0;transform:translateY(-10px)}
      :host([open]) [part=content]>slot{opacity:1;transform:translateY(0)}
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) [part=panel]{transition:grid-template-rows 280ms ${easing.out}}
        :host(:not([motion=none])) [part=content]>slot{transition:transform 280ms ${easing.elastic} 30ms,opacity 200ms ease}
        :host(:not([motion=none])) [part=icon]{transition:transform 300ms ${easing.elastic}}
        :host(:not([motion=none])) [part=trigger]{transition:transform 180ms ${easing.elastic}}
        :host(:not([motion=none])) [part=trigger]:active{transform:scale(.97,1.03)}
        :host([motion=subtle]) [part=panel]{transition:grid-template-rows 200ms ease}
        :host([motion=subtle]) [part=content]>slot{transition:transform 180ms ease,opacity 160ms ease}
        :host([motion=subtle]) [part=icon]{transition:transform 200ms ease}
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
  get disabled() {
    return this.hasAttribute("disabled")
  }
  set disabled(val: boolean) {
    this.toggleAttribute("disabled", val)
  }

  attributeChangedCallback() {
    this.sync()
  }

  private sync() {
    this.trigger.ariaExpanded = String(this.open)
    this.trigger.disabled = this.disabled
    this.panel.toggleAttribute("inert", !this.open)
  }

  protected onConnect(signal: AbortSignal) {
    this.sync()
    this.trigger.addEventListener(
      "click",
      () => {
        if (this.disabled) return
        this.open = !this.open
        const motion = this.getAttribute("motion")
        const intensity = motion === "none" ? 0 : motion === "subtle" ? 0.3 : 0.7
        if (intensity) squash(this.base, { signal, intensity })
        this.dispatchEvent(new Event("toggle", { bubbles: true, composed: true }))
      },
      { signal },
    )
  }
}
