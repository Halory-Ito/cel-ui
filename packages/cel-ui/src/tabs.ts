import { define } from "./core/define"
import { CelTabs } from "./components/tabs/tabs"
define("cel-tabs", CelTabs)
declare global {
  interface HTMLElementTagNameMap {
    "cel-tabs": CelTabs
  }
}
