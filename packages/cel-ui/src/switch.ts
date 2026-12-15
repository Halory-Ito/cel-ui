import { define } from "./core/define"
import { CelSwitch } from "./components/switch/switch"
define("cel-switch", CelSwitch)
declare global {
  interface HTMLElementTagNameMap {
    "cel-switch": CelSwitch
  }
}
