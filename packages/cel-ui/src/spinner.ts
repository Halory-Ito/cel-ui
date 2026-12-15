import { define } from "./core/define"
import { CelSpinner } from "./components/spinner/spinner"
define("cel-spinner", CelSpinner)
declare global {
  interface HTMLElementTagNameMap {
    "cel-spinner": CelSpinner
  }
}
