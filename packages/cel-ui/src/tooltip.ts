import { define } from "./core/define"
import { CelTooltip } from "./components/tooltip/tooltip"
define("cel-tooltip", CelTooltip)
declare global {
  interface HTMLElementTagNameMap {
    "cel-tooltip": CelTooltip
  }
}
