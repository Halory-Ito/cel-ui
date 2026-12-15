import { define } from "./core/define"
import { CelBadge } from "./components/badge/badge"
define("cel-badge", CelBadge)
declare global {
  interface HTMLElementTagNameMap {
    "cel-badge": CelBadge
  }
}
