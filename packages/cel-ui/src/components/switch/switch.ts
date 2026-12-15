import { CelToggle } from "../../core/toggle"
import { adoptStyles } from "../../core/styles"
import { animate, easing } from "../../motion"
export class CelSwitch extends CelToggle {
  private thumb = document.createElement("i")
  constructor() {
    super()
    this.face.append(this.thumb)
    this.thumb.part.add("thumb")
    this.control.role = "switch"
    adoptStyles(
      this.root,
      `
 span{width:78px;height:44px;border-radius:30px;background:var(--cel-track,#d4cfdd);justify-items:start;padding:5px;direction:ltr;box-shadow:inset 0 3px 5px #49356b22,0 2px 0 #fff9}
 i{width:34px;height:34px;border-radius:50%;background:#fffefa;box-shadow:0 3px 5px #36446833,inset 0 -3px 2px #7266a31a}
 [aria-checked=true] span{background:var(--cel-accent,#74cfc6)}
 [aria-checked=true] i{translate:34px}
 @media(prefers-reduced-motion:no-preference){
   :host(:not([motion=none])) span{transition:background-color 150ms ease-out}
   :host(:not([motion=none])) i{transition:translate 240ms ${easing.elastic}}
   :host([motion=subtle]) i{transition:translate 180ms ${easing.out}}
   :host(:not([motion=none])) button:enabled:active i{scale: .94 1.04}
 }
 `,
    )
  }
  protected feedback(signal: AbortSignal) {
    const d = (this.checked ? 1 : -1) * this.intensity
    const k = this.intensity
    animate(
      this.thumb,
      [
        { transform: "none" },
        { offset: 0.26, transform: `scale(${1 + 0.12 * k},${1 - 0.085 * k})`, easing: easing.out },
        {
          offset: 0.65,
          transform: `translateX(${-1.2 * d}px) scale(${1 - 0.06 * k},${1 + 0.045 * k})`,
          easing: easing.out,
        },
        { transform: "none" },
      ],
      { signal, duration: k ? 270 : 0 },
    )
  }
}
