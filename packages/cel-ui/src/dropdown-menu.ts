import { define } from "./core/define"
import { CelDropdownMenu } from "./components/dropdown-menu/dropdown-menu"
define("cel-dropdown-menu", CelDropdownMenu)
declare global {
  interface HTMLElementTagNameMap {
    "cel-dropdown-menu": CelDropdownMenu
  }
}
