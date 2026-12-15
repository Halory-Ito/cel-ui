import { adoptStyles } from "../../core/styles"
export class CelSpinner extends HTMLElement {
  constructor() {
    super()
    const root = this.attachShadow({ mode: "open" })
    root.innerHTML = '<span part="base"></span>'
    const info = this.attachInternals()
    info.role = "status"
    info.ariaLabel = "Loading"
    adoptStyles(
      root,
      `:host{display:inline-flex;vertical-align:middle}
 span{width:var(--cel-spinner-size,1.6em);aspect-ratio:1;border:.24em solid var(--cel-track,#ede2e8);border-top-color:var(--cel-accent,#74cfc6);border-radius:50%}
 @keyframes spin{to{rotate:1turn}}
 @media(prefers-reduced-motion:no-preference){:host(:not([motion=none])) span{animation:spin .8s linear infinite}}`,
    )
  }
}
