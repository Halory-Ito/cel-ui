import { define } from "./core/define"
import { CelInput } from "./components/input/input"
define("cel-input", CelInput)
declare global {
  interface HTMLElementTagNameMap {
    "cel-input": CelInput
  }
}
