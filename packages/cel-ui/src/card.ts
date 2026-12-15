import { define } from "./core/define"
import { CelCard } from "./components/card/card"
define("cel-card", CelCard)
declare global {
  interface HTMLElementTagNameMap {
    "cel-card": CelCard
  }
}
