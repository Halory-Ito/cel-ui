import { CelControl } from "../../core/control"
import { adoptStyles } from "../../core/styles"
import { easing, squash } from "../../motion"

export class CelButton extends CelControl {
  constructor() {
    super()
    const icon = document.createElement("slot")
    icon.name = "icon"
    const endIcon = document.createElement("slot")
    endIcon.name = "end-icon"
    this.face.append(icon, this.control.querySelector("slot")!, endIcon)
    adoptStyles(
      this.root,
      `
      button{border-radius:var(--cel-radius,999px)}
      [part=face]{display:flex;align-items:center;justify-content:center;gap:.5em}
      slot[name]::slotted(*){display:block;width:1.2em;height:1.2em;flex:none}
      :host([icon-only]) span{width:48px;height:48px;padding:0}
      span{padding:0 1.65em;min-height:48px;background:var(--cel-accent,#ffabc1);color:var(--cel-accent-ink,var(--cel-ink,#662d49));font-weight:700;border-radius:inherit;box-shadow:inset 0 3px 3px #ffffff80,inset 0 -4px 3px #ab306425,0 4px 0 #aa476333,0 7px 12px #a0365a17;transform-origin:50% 80%}
      button:enabled:active span{box-shadow:inset 0 3px 5px #92244d26,0 1px 0 #a8476333}
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) span{transition:transform 260ms ${easing.elastic},box-shadow 100ms ease-out}
        :host(:not([motion=none])) button:enabled:active span{transform:translateY(3px) scale(1.045,.91);transition:transform 100ms ${easing.out}}
        :host([motion=subtle]) button:enabled:active span{transform:translateY(1px) scale(1.015,.97)}
      }
    `,
    )
  }
  protected onConnect(signal: AbortSignal) {
    this.control.addEventListener(
      "click",
      (event) => {
        // A quick tap or programmatic click may skip the painted :active state.
        if (getComputedStyle(this.face).transform === "none") {
          squash(this.face, { signal, intensity: this.intensity * 0.65 })
        }
        queueMicrotask(() => {
          if (event.defaultPrevented || this.control.disabled) return
          const form = this.internals.form
          if (this.getAttribute("type") === "submit") form?.requestSubmit()
          if (this.getAttribute("type") === "reset") form?.reset()
        })
      },
      { signal },
    )
  }
}
