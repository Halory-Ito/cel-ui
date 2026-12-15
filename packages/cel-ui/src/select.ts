import { define } from "./core/define"
import { CelSelect } from "./components/select/select"
import { CelOption } from "./components/select/option"
define("cel-option", CelOption)
define("cel-select", CelSelect)
declare global {
  interface HTMLElementTagNameMap {
    "cel-option": CelOption
    "cel-select": CelSelect
  }
}
