import { define } from "./core/define"
import { CelProgress } from "./components/progress/progress"
define("cel-progress", CelProgress)
declare global {
  interface HTMLElementTagNameMap {
    "cel-progress": CelProgress
  }
}
