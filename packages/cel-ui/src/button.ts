import { define } from "./core/define"
import { CelButton } from "./components/button/button"
define("cel-button", CelButton)
declare global {
  interface HTMLElementTagNameMap {
    "cel-button": CelButton
  }
}
