import { define } from "./core/define"
import { CelTextarea } from "./components/textarea/textarea"
define("cel-textarea", CelTextarea)
declare global {
  interface HTMLElementTagNameMap {
    "cel-textarea": CelTextarea
  }
}
