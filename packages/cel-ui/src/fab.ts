import { define } from "./core/define"
import { CelFab } from "./components/fab/fab"
define("cel-fab", CelFab)
declare global {
  interface HTMLElementTagNameMap {
    "cel-fab": CelFab
  }
}
