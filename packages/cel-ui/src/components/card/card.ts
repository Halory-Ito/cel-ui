import { CelElement } from "../../core/element"
import { adoptStyles } from "../../core/styles"
import { easing } from "../../motion/animate"

export class CelCard extends CelElement {
  constructor() {
    super()
    this.root.innerHTML = `<div part="base"><slot name="media" part="media"></slot><div part="content"><slot name="header" part="header"></slot><slot part="body"></slot><slot name="footer" part="footer"></slot></div></div>`
    // Separate axes let the vertical scale compress on exit while width settles.
    adoptStyles(
      this.root,
      `
      :host{display:block;min-width:0}
      :host([hidden]){display:none}
      [part=base]{background:var(--cel-surface,#fffcfa);color:var(--cel-ink,#543d4b);border-radius:var(--cel-radius,22px);overflow:hidden;box-shadow:0 3px 0 #78526513,0 8px 20px #7852650d}
      [part=content]{display:flex;flex-direction:column;gap:.65em;padding:var(--cel-padding,1.25em);overflow-wrap:anywhere}
      slot[name=media]::slotted(img){display:block;width:100%;height:auto}
      slot[name=header]{font-size:1.12em;font-weight:700}
      slot[name=footer]{font-size:.9em}
      @media(prefers-reduced-motion:no-preference) and (hover:hover) and (pointer:fine){
        :host([motion=subtle]){--grow:1.018}
        :host(:not([motion=none])) [part=base]{
          transition:scale 260ms ${easing.elastic},transform 260ms linear(0,2.25 32%,.88 74%,1)
        }
        :host(:not([motion=none]):hover) [part=base]{
          scale:var(--grow,1.045) 1;
          transform:scaleY(var(--grow,1.045));
          transition:scale 220ms ${easing.elastic},transform 220ms ${easing.elastic}
        }
      }
    `,
    )
  }
  protected onConnect() {}
}
