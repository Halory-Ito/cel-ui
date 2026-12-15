import { define } from "./core/define"
import { CelAccordion } from "./components/accordion/accordion"
define("cel-accordion", CelAccordion)
declare global {
  interface HTMLElementTagNameMap {
    "cel-accordion": CelAccordion
  }
}
