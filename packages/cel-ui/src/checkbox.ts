import { define } from "./core/define"
import { CelCheckbox } from "./components/checkbox/checkbox"
define("cel-checkbox", CelCheckbox)
declare global {
  interface HTMLElementTagNameMap {
    "cel-checkbox": CelCheckbox
  }
}
