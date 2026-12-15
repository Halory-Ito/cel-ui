import { CelChoice } from "../../core/choice"
import { adoptStyles } from "../../core/styles"
export class CelRadio extends HTMLElement {
  constructor() {
    super()
    const root = this.attachShadow({ mode: "open" })
    root.innerHTML = '<i part="base"></i><slot></slot>'
    adoptStyles(
      root,
      `i{width:1em;height:1em;border-radius:50%;border:2px solid var(--cel-track,#bfafbc);display:grid;place-items:center}
 i:after{content:"";width:.72em;height:.72em;border-radius:50%;background:var(--cel-accent,#74cfc6);scale:0}
 :host([aria-checked=true]) i:after{scale:1}
 @media(prefers-reduced-motion:no-preference){:host(:not([motion=none])) i:after{transition:scale .24s cubic-bezier(.2,1.7,.35,1)}}`,
    )
  }
}
export class CelRadioGroup extends CelChoice {
  constructor() {
    super("cel-radio", "")
  }
}
