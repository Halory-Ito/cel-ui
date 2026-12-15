export function define(
  name: string,
  constructor: CustomElementConstructor,
  registry: CustomElementRegistry = customElements,
): void {
  const existing = registry.get(name)
  if (existing === constructor) return
  if (existing) throw new Error(`A different element is already registered as <${name}>`)
  registry.define(name, constructor)
}
