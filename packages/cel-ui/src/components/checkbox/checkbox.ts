import { CelToggle } from "../../core/toggle"
import { adoptStyles } from "../../core/styles"
import { animate, easing } from "../../motion"
export class CelCheckbox extends CelToggle {
  constructor() {
    super()
    this.control.role = "checkbox"
    adoptStyles(
      this.root,
      `
 span{width:40px;height:40px;border-radius:var(--cel-radius,14px);background:#fff;box-shadow:inset 0 0 0 2px #cbbdde,0 3px 0 #72489e22}
 [aria-checked=true] span{background:var(--cel-accent,#a38ae2);box-shadow:inset 0 3px 3px #ffffff60,inset 0 -3px 3px #61338c20,0 3px 0 #72489e33}
 span::after{content:"";width:16px;height:8px;border:solid var(--cel-ink,white);border-width:0 0 4px 4px;transform:translateY(-2px) rotate(-45deg);opacity:0;scale:.72}
 [aria-checked=true] span::after{opacity:1;scale:1}
 @media(prefers-reduced-motion:no-preference){
   :host(:not([motion=none])) span::after{transition:opacity 100ms ease-out,scale 100ms ease-out}
   :host(:not([motion=none])) [aria-checked=true] span::after{transition:opacity 100ms ease-out,scale 200ms ${easing.elastic} 40ms}
   :host([motion=subtle]) span::after{scale:.92}
   :host([motion=subtle]) [aria-checked=true] span::after{scale:1}
 }
 `,
    )
  }
  protected feedback(signal: AbortSignal) {
    const i = this.intensity
    animate(
      this.face,
      [
        { transform: "none", easing: easing.out },
        {
          offset: 0.24,
          transform: `scale(${1 - 0.085 * i}) rotate(${-3 * i}deg)`,
          easing: easing.elastic,
        },
        { transform: "none" },
      ],
      { signal, duration: i ? 240 : 0 },
    )
  }
}
