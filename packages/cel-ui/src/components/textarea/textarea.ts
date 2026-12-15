import { CelField } from "../../core/field"
export class CelTextarea extends CelField {
  constructor() {
    super(
      document.createElement("textarea"),
      `textarea{display:block;resize:vertical;min-height:5rem;border:2px solid var(--cel-track,#e5d8e0);background:var(--cel-surface,#fffcfa);border-radius:var(--cel-radius,18px);padding:.8em 1em;line-height:1.5}
 textarea:focus{border-color:var(--cel-accent,#74cfc6)}
 @media(prefers-reduced-motion:no-preference){:host(:not([motion=none])) textarea{transition:border-color .18s,height .2s}}`,
    )
  }
}
