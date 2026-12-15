import { adoptStyles } from "../../core/styles"
export class CelSkeleton extends HTMLElement {
  constructor() {
    super()
    const root = this.attachShadow({ mode: "open" })
    root.innerHTML = '<div part="base"></div>'
    this.attachInternals().ariaHidden = "true"
    adoptStyles(
      root,
      `:host{display:block;width:12rem;max-width:100%;height:1em;border-radius:.5em;overflow:hidden;background:var(--cel-track,#ede2e8)}
 div{height:100%;translate:-100%;background:linear-gradient(100deg,transparent,#fff8,transparent)}
 @keyframes shine{to{translate:100%}}
 @media(prefers-reduced-motion:no-preference){:host(:not([motion=none])) div{animation:shine 1.5s ease-in-out infinite}}`,
    )
  }
}
