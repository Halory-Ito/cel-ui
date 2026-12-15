import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelTabs extends CelElement {
  static observedAttributes = ["value", "motion"]
  private readonly list = document.createElement("div")
  private readonly indicator = document.createElement("span")
  private readonly tabSlot = document.createElement("slot")
  private readonly panelSlot = document.createElement("slot")

  constructor() {
    super()
    this.list.part.add("base")
    this.list.role = "tablist"
    this.indicator.part.add("indicator")
    this.indicator.ariaHidden = "true"
    this.tabSlot.name = "tab"
    this.list.append(this.indicator, this.tabSlot)
    const panels = document.createElement("div")
    panels.part.add("panels")
    panels.append(this.panelSlot)
    this.root.append(this.list, panels)
    adoptStyles(
      this.root,
      `
      :host{display:block;width:100%;min-width:0}
      :host([hidden]){display:none}
      [part=base]{
        position:relative;display:inline-flex;align-items:center;gap:4px;
        padding:5px;border-radius:999px;
        background:var(--cel-surface,#fffcfa);
        border:1.5px solid var(--cel-border,#eadce3);
        box-shadow:inset 0 2px 4px #78526510,0 3px 10px #7852650d
      }
      [part=indicator]{
        position:absolute;top:5px;bottom:5px;left:0;border-radius:999px;
        background:var(--cel-accent,#ffabc1);
        box-shadow:inset 0 2px 2px #ffffff70,0 3px 8px #7852651f;
        pointer-events:none;opacity:0
      }
      slot[name=tab]::slotted(*){
        position:relative;z-index:1;
        border:0 !important;background:transparent !important;box-shadow:none !important;
        padding:.42em 1.05em !important;border-radius:999px;
        font:inherit;font-size:.9em;font-weight:700;
        color:var(--cel-muted,#7d6070);cursor:pointer;white-space:nowrap;
        transition:color 180ms ease
      }
      slot[name=tab]::slotted([aria-selected=true]){
        color:var(--cel-accent-ink,#662d49) !important
      }
      [part=panels]{margin-top:.9em;font-size:.92em;color:var(--cel-muted,#786572)}
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) [part=indicator]{
          transition:transform 260ms ${easing.elastic},width 260ms ${easing.elastic},opacity 140ms ease
        }
        :host([motion=subtle]) [part=indicator]{
          transition:transform 180ms ease,width 180ms ease,opacity 140ms ease
        }
      }
    `,
    )
  }

  get value() {
    return this.getAttribute("value") ?? ""
  }
  set value(val: string) {
    this.setAttribute("value", val)
  }

  private get tabs() {
    return this.tabSlot
      .assignedElements({ flatten: true })
      .filter((el): el is HTMLElement => el instanceof HTMLElement)
  }
  private get panels() {
    return this.panelSlot
      .assignedElements({ flatten: true })
      .filter((el): el is HTMLElement => el instanceof HTMLElement)
  }
  private tabValue(el: HTMLElement) {
    return el.dataset.value ?? el.getAttribute("value") ?? ""
  }

  attributeChangedCallback(name: string) {
    if (name === "value") this.sync()
  }

  private sync() {
    const tabs = this.tabs
    const first = tabs[0]
    if (!first) return
    let current = this.value
    if (!tabs.some((t) => this.tabValue(t) === current)) {
      current = this.tabValue(first)
      if (current && this.getAttribute("value") !== current) this.setAttribute("value", current)
    }
    let active: HTMLElement | undefined
    for (const tab of tabs) {
      const selected = this.tabValue(tab) === current
      tab.role = "tab"
      tab.ariaSelected = String(selected)
      tab.tabIndex = selected ? 0 : -1
      if (selected) active = tab
    }
    for (const panel of this.panels) {
      const key = panel.dataset.panel ?? panel.getAttribute("name") ?? ""
      panel.role = "tabpanel"
      panel.hidden = key !== current
    }
    if (active) {
      const listRect = this.list.getBoundingClientRect()
      const rect = active.getBoundingClientRect()
      const scale = this.list.offsetWidth ? listRect.width / this.list.offsetWidth : 1
      if (rect.width > 0) {
        this.indicator.style.width = `${rect.width / scale}px`
        this.indicator.style.transform = `translateX(${(rect.left - listRect.left) / scale - this.list.clientLeft}px)`
        this.indicator.style.opacity = "1"
      }
    }
  }

  protected onConnect(signal: AbortSignal) {
    const select = (tab: HTMLElement) => {
      const next = this.tabValue(tab)
      if (!next || next === this.value) return
      this.value = next
      this.dispatchEvent(new Event("change", { bubbles: true, composed: true }))
    }
    this.tabSlot.addEventListener("slotchange", () => this.sync(), { signal })
    this.panelSlot.addEventListener("slotchange", () => this.sync(), { signal })
    this.list.addEventListener(
      "click",
      (event) => {
        const target = (event.target as HTMLElement | null)?.closest?.(
          "[slot=tab]",
        ) as HTMLElement | null
        if (target && this.tabs.includes(target)) {
          event.preventDefault()
          select(target)
        }
      },
      { signal },
    )
    this.list.addEventListener(
      "keydown",
      (event) => {
        const tabs = this.tabs
        const index = tabs.findIndex((t) => t.ariaSelected === "true")
        if (index < 0) return
        let next = index
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length
        else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length
        else if (event.key === "Home") next = 0
        else if (event.key === "End") next = tabs.length - 1
        else return
        const target = tabs[next]
        if (!target) return
        event.preventDefault()
        target.focus()
        select(target)
      },
      { signal },
    )
    queueMicrotask(() => this.sync())
  }
}
