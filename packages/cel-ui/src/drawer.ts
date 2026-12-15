import { define } from "./core/define"
import { CelDrawer } from "./components/drawer/drawer"
define("cel-drawer", CelDrawer)
declare global {
  interface HTMLElementTagNameMap {
    "cel-drawer": CelDrawer
  }
}
