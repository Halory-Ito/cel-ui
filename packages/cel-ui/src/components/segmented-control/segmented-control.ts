import { CelChoice } from "../../core/choice"
export class CelSegmentedControl extends CelChoice {
  constructor() {
    super(
      "button",
      `div{background:var(--cel-surface-2,#f3e9ef);border-radius:1.4em;padding:.25em}
 ::slotted(button){border:0;background:transparent;border-radius:1.2em}
 ::slotted([aria-checked=true]){background:var(--cel-accent,#74cfc6);box-shadow:0 2px 4px #543d4b22}
 @media(prefers-reduced-motion:no-preference){:host(:not([motion=none])) ::slotted(button){transition:background-color .2s,box-shadow .2s,scale .2s}
 :host(:not([motion=none])) ::slotted(:active){scale:.95}}`,
    )
  }
}
