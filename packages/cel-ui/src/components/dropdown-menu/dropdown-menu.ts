import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
export class CelDropdownMenu extends CelElement {
  private menu = document.createElement("div")
  constructor() {
    super()
    this.root.innerHTML = '<slot name="trigger"></slot>'
    this.menu.part.add("base")
    this.menu.popover = "auto"
    this.menu.role = "menu"
    this.menu.innerHTML = "<slot></slot>"
    this.root.append(this.menu)
    adoptStyles(
      this.root,
      `div{position:fixed;inset:auto;margin:0;padding:.35rem;border:1px solid #543d4b18;border-radius:18px;box-shadow:0 8px 28px #543d4b22;background:var(--cel-surface,#fffcfa);color:var(--cel-ink,#543d4b);min-width:min(10em,80vw);max-width:90vw;max-height:45vh;overflow:auto}
 div:popover-open{display:grid}
 div ::slotted(button){text-align:start;font:inherit;padding:.6em 1em;border:0;border-radius:12px;background:transparent;color:inherit;cursor:pointer}
 div ::slotted(:disabled){opacity:.5}
 div ::slotted(:focus),div ::slotted(:hover:enabled){background:var(--cel-surface-2,#f7eaf0)}
 @keyframes enter{from{opacity:0;translate:0 -.4em}}
 @media(prefers-reduced-motion:no-preference){:host(:not([motion=none])) div:popover-open{animation:enter .18s ease-out}}`,
    )
  }
  protected onConnect(signal: AbortSignal) {
    const slot = this.root.querySelector("slot")!
    const trigger = () => this.querySelector<HTMLElement>(':scope > [slot="trigger"]')
    const items = () =>
      Array.from(this.querySelectorAll<HTMLButtonElement>(":scope > button:not([slot]):enabled"))
    const sync = () => {
      const button = trigger()
      if (button) {
        button.ariaHasPopup = "menu"
        button.ariaExpanded = String(this.menu.matches(":popover-open"))
      }
      for (const el of this.querySelectorAll<HTMLButtonElement>(":scope > button:not([slot])")) {
        el.role = "menuitem"
        el.tabIndex = -1
      }
    }
    const place = () => {
      const rect = trigger()?.getBoundingClientRect()
      if (!rect || !this.menu.matches(":popover-open")) return
      const { offsetWidth: w, offsetHeight: h } = this.menu
      this.menu.style.left = Math.max(4, Math.min(rect.left, innerWidth - w - 4)) + "px"
      this.menu.style.top =
        Math.max(4, rect.bottom + h + 8 > innerHeight ? rect.top - h - 6 : rect.bottom + 6) + "px"
    }
    const show = (last = false) => {
      this.menu.showPopover()
      place()
      sync()
      items()
        .at(last ? -1 : 0)
        ?.focus()
    }
    const close = () => {
      this.menu.hidePopover()
      sync()
      trigger()?.focus()
    }
    this.root.addEventListener("slotchange", sync, { signal })
    this.menu.addEventListener("toggle", sync, { signal })
    // Native light dismissal can run between pointerdown and click.
    let wasOpen = false
    slot.addEventListener(
      "pointerdown",
      () => {
        wasOpen = this.menu.matches(":popover-open")
      },
      { signal },
    )
    slot.addEventListener(
      "click",
      (e) => {
        e.preventDefault()
        if ((e.detail && wasOpen) || this.menu.matches(":popover-open")) close()
        else show()
        wasOpen = false
      },
      { signal },
    )
    this.menu.addEventListener(
      "click",
      (e) => {
        if (items().some((el) => e.composedPath().includes(el))) {
          e.preventDefault()
          close()
        }
      },
      { signal },
    )
    this.addEventListener(
      "keydown",
      (e) => {
        const list = items()
        const index = list.indexOf(e.target as HTMLButtonElement)
        if (index < 0) {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            show(e.key === "ArrowUp")
          }
          return
        }
        if (e.key === "Escape") {
          e.preventDefault()
          close()
          return
        }
        if (e.key === "Tab") {
          close()
          return
        }
        const next = (
          { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: list.length - 1 } as Record<
            string,
            number
          >
        )[e.key]
        if (next !== undefined) {
          e.preventDefault()
          list.at(next % list.length)?.focus()
        }
      },
      { signal },
    )
    window.addEventListener("resize", place, { signal })
    window.addEventListener("scroll", place, { signal, capture: true })
    sync()
  }
}
