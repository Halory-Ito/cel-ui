import { define } from "./core/define"
import { CelSegmentedControl } from "./components/segmented-control/segmented-control"
define("cel-segmented-control", CelSegmentedControl)
declare global {
  interface HTMLElementTagNameMap {
    "cel-segmented-control": CelSegmentedControl
  }
}
