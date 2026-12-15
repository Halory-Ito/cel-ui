export abstract class CelElement extends HTMLElement {
  protected readonly root = this.attachShadow({ mode: "open" })
  #connection: AbortController | undefined

  connectedCallback() {
    if (!this.isConnected || this.#connection) return
    this.#connection = new AbortController()
    this.onConnect(this.#connection.signal)
  }

  disconnectedCallback() {
    this.#connection?.abort()
    this.#connection = undefined
  }

  // Build stable DOM once in the constructor. Bind listeners on each connection.
  protected abstract onConnect(signal: AbortSignal): void
}
