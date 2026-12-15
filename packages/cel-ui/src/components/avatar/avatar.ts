import { adoptStyles } from "../../core/styles"
export class CelAvatar extends HTMLElement {
  static observedAttributes = ["src", "alt"]
  private image = document.createElement("img")
  constructor() {
    super()
    const root = this.attachShadow({ mode: "open" })
    root.innerHTML = '<span part="base"><slot></slot></span>'
    this.image.hidden = true
    this.image.onload = () => {
      this.image.hidden = false
    }
    this.image.onerror = () => {
      this.image.hidden = true
    }
    this.image.alt = ""
    root.prepend(this.image)
    adoptStyles(
      root,
      `:host{position:relative;display:inline-grid;vertical-align:middle;place-items:center;width:var(--cel-avatar-size,3em);aspect-ratio:1;border-radius:50%;overflow:hidden;background:var(--cel-accent,#74cfc6);color:var(--cel-ink,#543d4b);font-weight:700}
 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 span{max-width:100%}
 img:not([hidden])~span{visibility:hidden}
 @keyframes appear{from{scale:.82;opacity:0}}
 @media(prefers-reduced-motion:no-preference){:host(:not([motion=none])) img{animation:appear .24s cubic-bezier(.25,1.4,.5,1)}}`,
    )
  }
  attributeChangedCallback(name: string) {
    if (name === "alt") {
      this.image.alt = this.getAttribute("alt") ?? ""
      return
    }
    this.image.hidden = true
    const src = this.getAttribute("src")
    if (src) this.image.src = src
    else this.image.removeAttribute("src")
  }
}
