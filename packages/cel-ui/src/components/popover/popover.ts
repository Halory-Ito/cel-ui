import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelPopover extends CelElement {
  static observedAttributes = ["open", "placement", "motion"]
  private readonly triggerSlot = document.createElement("slot")
  private readonly panel = document.createElement("div")
  private anim: Animation | undefined

  constructor() {
    super()
    this.triggerSlot.name = "trigger"
    this.panel.part.add("base")
    this.panel.popover = "manual"
    this.panel.append(document.createElement("slot"))
    this.root.append(this.triggerSlot, this.panel)
    adoptStyles(
      this.root,
      `
      :host{display:inline-flex;align-items:center}
      :host([hidden]){display:none}
      [part=base]{
        position:fixed;inset:auto;margin:0;
        min-width:180px;padding:.85em 1em;border-radius:18px;
        background:var(--cel-surface,#fffcfa);color:var(--cel-ink,#543d4b);
        border:1.5px solid var(--cel-border,#eadce3);
        box-shadow:0 12px 28px #543d4b26,0 3px 0 #78526512;
        transform:translateX(-50%);transform-origin:50% 0%
      }
      :host([placement=top]) [part=base]{transform-origin:50% 100%}
    `,
    )
  }

  get open() {
    return this.hasAttribute("open")
  }
  set open(val: boolean) {
    this.toggleAttribute("open", val)
  }

  attributeChangedCallback(name: string) {
    if (name === "open" || name === "placement") this.sync()
  }

  private position() {
    const rect = this.getBoundingClientRect()
    this.panel.style.left = `${rect.left + rect.width / 2}px`
    if (this.getAttribute("placement") === "top") {
      this.panel.style.top = "auto"
      this.panel.style.bottom = `${window.innerHeight - rect.top + 10}px`
    } else {
      this.panel.style.bottom = "auto"
      this.panel.style.top = `${rect.bottom + 10}px`
    }
  }

  private sync() {
    const motion = this.getAttribute("motion")
    const reduced = motion === "none" || matchMedia("(prefers-reduced-motion: reduce)").matches
    const subtle = motion === "subtle"
    const dir = this.getAttribute("placement") === "top" ? 1 : -1

    this.anim?.cancel()
    this.anim = undefined

    if (this.open) {
      this.position()
      if (!this.panel.matches(":popover-open")) this.panel.showPopover()
      if (reduced) return
      this.anim = this.panel.animate(
        subtle
          ? [
              { opacity: 0, transform: `translateX(-50%) translateY(${dir * 6}px) scale(.96)` },
              { opacity: 1, transform: "translateX(-50%) translateY(0) scale(1)" },
            ]
          : [
              {
                opacity: 0,
                transform: `translateX(-50%) translateY(${dir * 14}px) rotate(${dir * 5}deg) scale(.84,1.1)`,
              },
              { opacity: 1, transform: "translateX(-50%) translateY(0) rotate(0) scale(1)" },
            ],
        { duration: subtle ? 160 : 280, easing: subtle ? easing.out : easing.elastic },
      )
    } else if (this.panel.matches(":popover-open")) {
      if (reduced) {
        this.panel.hidePopover()
        return
      }
      const anim = this.panel.animate(
        subtle
          ? [
              { opacity: 1, transform: "translateX(-50%) translateY(0) scale(1)" },
              { opacity: 0, transform: `translateX(-50%) translateY(${dir * 6}px) scale(.96)` },
            ]
          : [
              { opacity: 1, transform: "translateX(-50%) translateY(0) rotate(0) scale(1)" },
              {
                offset: 0.45,
                opacity: 0.55,
                transform: `translateX(-50%) translateY(${dir * 4}px) rotate(${-dir * 3}deg) scale(1.04,.9)`,
              },
              {
                opacity: 0,
                transform: `translateX(-50%) translateY(${dir * 12}px) rotate(${-dir * 5}deg) scale(.84,.76)`,
              },
            ],
        { duration: subtle ? 140 : 200, easing: easing.out, fill: "forwards" },
      )
      this.anim = anim
      const finish = () => {
        if (!this.open && this.panel.matches(":popover-open")) this.panel.hidePopover()
        anim.cancel()
        if (this.anim === anim) this.anim = undefined
      }
      anim.finished.then(finish, finish)
    }
  }

  protected onConnect(signal: AbortSignal) {
    this.sync()
    this.triggerSlot.addEventListener(
      "click",
      () => {
        this.open = !this.open
        this.dispatchEvent(new Event("toggle", { bubbles: true, composed: true }))
      },
      { signal },
    )
    document.addEventListener(
      "click",
      (event) => {
        if (this.open && !event.composedPath().includes(this)) this.open = false
      },
      { signal },
    )
    document.addEventListener(
      "keydown",
      (event) => {
        if (this.open && event.key === "Escape") this.open = false
      },
      { signal },
    )
    window.addEventListener(
      "scroll",
      () => {
        if (this.open) this.position()
      },
      { signal, passive: true, capture: true },
    )
    window.addEventListener(
      "resize",
      () => {
        if (this.open) this.position()
      },
      { signal, passive: true },
    )
  }
}
