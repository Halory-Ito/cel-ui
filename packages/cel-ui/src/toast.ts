import { define } from "./core/define"
import { CelToast } from "./components/toast/toast"
define("cel-toast", CelToast)
declare global {
  interface HTMLElementTagNameMap {
    "cel-toast": CelToast
  }
}
