import { define } from "./core/define"
import { CelSkeleton } from "./components/skeleton/skeleton"
define("cel-skeleton", CelSkeleton)
declare global {
  interface HTMLElementTagNameMap {
    "cel-skeleton": CelSkeleton
  }
}
