import { define } from "./core/define"
import { CelAvatar } from "./components/avatar/avatar"
define("cel-avatar", CelAvatar)
declare global {
  interface HTMLElementTagNameMap {
    "cel-avatar": CelAvatar
  }
}
