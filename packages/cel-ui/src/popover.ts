import { define } from "./core/define"
import { CelPopover } from "./components/popover/popover"
define("cel-popover", CelPopover)
declare global {
  interface HTMLElementTagNameMap {
    "cel-popover": CelPopover
  }
}
