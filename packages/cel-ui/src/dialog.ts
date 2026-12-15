import { define } from "./core/define"
import { CelDialog } from "./components/dialog/dialog"
define("cel-dialog", CelDialog)
declare global {
  interface HTMLElementTagNameMap {
    "cel-dialog": CelDialog
  }
}
