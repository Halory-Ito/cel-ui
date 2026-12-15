import { define } from "./core/define"
import { CelSlider } from "./components/slider/slider"
define("cel-slider", CelSlider)
declare global {
  interface HTMLElementTagNameMap {
    "cel-slider": CelSlider
  }
}
