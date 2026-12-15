import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelBadge extends CelElement {
  constructor() {
    super()
    this.root.innerHTML = `<span part="base"><slot name="prefix"></slot><slot></slot><slot name="suffix"></slot></span>`
    adoptStyles(
      this.root,
      `
      :host{display:inline-block;vertical-align:middle}
      :host([hidden]){display:none}
      [part=base]{
        display:inline-flex;align-items:center;gap:.35em;
        padding:.28em .75em;border-radius:999px;
        font-size:.82em;font-weight:700;line-height:1.25;letter-spacing:.01em;
        background:var(--cel-badge-bg,#ffe6ef);
        color:var(--cel-badge-ink,#b03a64);
        box-shadow:inset 0 1px 0 #ffffff99,0 2px 0 #78526512;
        user-select:none
      }
      :host([variant=mint]) [part=base]{background:var(--cel-badge-bg,#dff7ee);color:var(--cel-badge-ink,#1f7a5c)}
      :host([variant=lavender]) [part=base]{background:var(--cel-badge-bg,#efe9ff);color:var(--cel-badge-ink,#5b3fb3)}
      :host([variant=neutral]) [part=base]{background:var(--cel-badge-bg,#f5eff2);color:var(--cel-badge-ink,#634a58)}
      slot[name]::slotted(*){display:inline-flex;align-items:center;width:1em;height:1em;flex:none}
      @media(prefers-reduced-motion:no-preference){
        :host(:not([motion=none])) [part=base]{transition:transform 220ms ${easing.elastic}}
        :host(:not([motion=none]):hover) [part=base]{transform:scale(1.06,.95)}
        :host([motion=subtle]:hover) [part=base]{transform:scale(1.025,.98)}
        :host(:not([motion=none]):active) [part=base]{transform:scale(.94,1.05)}
      }
    `,
    )
  }
  protected onConnect() {}
}
