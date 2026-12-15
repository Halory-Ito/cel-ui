import { CelField } from "../../core/field"
import { easing } from "../../motion/animate"
export class CelSlider extends CelField {
  constructor() {
    const range = document.createElement("input")
    range.type = "range"
    const thumb = (pseudo: string) => `
      :host(:not([motion=none])) input:enabled${pseudo}{
        transition:scale 260ms ${easing.elastic},transform 260ms linear(0,1.65 32%,.88 74%,1)
      }
      @media (hover:hover) and (pointer:fine){
        :host(:not([motion=none])) input:enabled:hover${pseudo}{
          scale:var(--thumb-grow,1.2) 1;
          transform:scaleY(var(--thumb-grow,1.2));
          transition:scale 220ms ${easing.elastic},transform 220ms ${easing.elastic}
        }
      }
      :host(:not([motion=none])) input:enabled:active${pseudo}{
        scale:1.25 1;
        transform:scaleY(.92)
      }
    `
    super(
      range,
      `input{margin:0;cursor:pointer;height:32px;vertical-align:middle}
 @media(prefers-reduced-motion:no-preference){
 :host([motion=subtle]){--thumb-grow:1.08}
 ${thumb("::-webkit-slider-thumb")}
 ${thumb("::-moz-range-thumb")}
 }`,
    )
  }
}
