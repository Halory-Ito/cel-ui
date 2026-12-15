import { define } from "./core/define"
import { CelRadio, CelRadioGroup } from "./components/radio/radio"
define("cel-radio", CelRadio)
define("cel-radio-group", CelRadioGroup)
declare global {
  interface HTMLElementTagNameMap {
    "cel-radio": CelRadio
    "cel-radio-group": CelRadioGroup
  }
}
