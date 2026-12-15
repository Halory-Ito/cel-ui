import "@cel-ui/core/register"
import "@cel-ui/core/theme.css"
import "./style.css"

const heart =
  '<svg slot="icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21 3.6 12.8C-2 6.6 6.1-1 12 5.5 17.9-1 26 6.6 20.4 12.8Z"/></svg>'
const plus =
  '<svg slot="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg>'
const studies = [
  ["Button", "Squash & stretch", "<cel-button>Press me</cel-button>"],
  ["Switch", "Anticipation", '<cel-switch aria-label="Run" checked></cel-switch>'],
  ["Checkbox", "Secondary action", '<cel-checkbox aria-label="Sparkle" checked></cel-checkbox>'],
  [
    "Icon button",
    "With text or icon only",
    `<cel-button>${heart}Like</cel-button><cel-button icon-only aria-label="Add">${plus}</cel-button>`,
  ],
  [
    "Select",
    "Follow through",
    '<cel-select aria-label="Flavor"><cel-option value="peach">Peach</cel-option><cel-option value="matcha">Matcha</cel-option><cel-option value="milk">Milk tea</cel-option><cel-option value="berry" disabled>Berry</cel-option></cel-select>',
  ],
  [
    "Card",
    "Squash & stretch",
    '<cel-card><strong slot="header">Strawberry mochi</strong>Soft rice cake, fresh berries.<small slot="footer">いちご大福</small></cel-card>',
  ],
  [
    "Badge",
    "Squash & stretch",
    '<cel-badge>Strawberry</cel-badge><cel-badge variant="mint">Mint</cel-badge><cel-badge variant="lavender">Taro</cel-badge>',
  ],
  [
    "Input",
    "Focus bounce",
    '<cel-input aria-label="Nickname" placeholder="Mochi lover..." clearable></cel-input>',
  ],
  [
    "Accordion",
    "Follow through",
    '<cel-accordion><span slot="summary">Why 12 principles?</span>Soft squash, anticipation, and elastic overshoot make UI feel alive.</cel-accordion>',
  ],
  [
    "Tabs",
    "Anticipation & slide",
    '<cel-tabs value="preview"><button type="button" slot="tab" data-value="preview">Preview</button><button type="button" slot="tab" data-value="code">Code</button><div data-panel="preview">Soft elastic pill indicator.</div><div data-panel="code">&lt;cel-tabs&gt;</div></cel-tabs>',
  ],
  [
    "Tooltip",
    "Pop-in overshoot",
    `<cel-tooltip content="Add to favorites"><cel-button icon-only aria-label="Favorite">${heart}</cel-button></cel-tooltip>`,
  ],
  [
    "Dialog",
    "Scale pop-in",
    '<cel-button data-open-dialog>Open dialog</cel-button><cel-dialog><span slot="header">Hello cel-ui</span>Native top-layer dialog with Kawaii elastic motion.<cel-button slot="footer" data-close-dialog>Got it</cel-button></cel-dialog>',
  ],
] as const
const main = document.querySelector("main")!
main.innerHTML = `
<header><strong><svg viewBox="0 0 40 40" width="38" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path fill="#fff" d="M3 25 22 16 37 23 18 34Z"/><path fill="#8bd8ce" d="M3 19 22 10 37 17 18 28Z"/><path fill="#ffabc1" d="M3 13 22 4 37 11 18 22Z"/></svg>cel-ui</strong><span>Web Components</span></header>
<h1>Motion playground<span>.</span></h1>
<p>Try the components to see animation principles in action.</p>
<div class="toolbar"><div class="controls"><label>Motion <select id="motion"><option value="playful">Playful</option><option value="subtle">Subtle</option><option value="none">None</option></select></label><label>Color <select id="color"><option value="strawberry">Strawberry</option><option value="mint">Mint</option><option value="lavender">Lavender</option><option value="peach">Peach</option><option value="sky">Sky</option><option value="lemon">Lemon</option></select></label><button id="theme" type="button">🌙 &nbsp;Dark</button></div><button id="reset">↺ &nbsp;Reset</button></div>
<section>${studies
  .map(
    ([name, principle, tag]) => `<article>
<div class="stage"><form class="demo">${tag}</form></div>
<div class="caption"><div><h2>${name}</h2><p>${principle}</p></div><button aria-label="Show ${name} code" aria-expanded="false">&lt;/&gt;</button></div>
<pre hidden></pre></article>`,
  )
  .join("")}</section>
<footer>cel-ui &nbsp; / &nbsp; Animation studies</footer>`
const select = main.querySelector<HTMLSelectElement>("#motion")!
const colorSelect = main.querySelector<HTMLSelectElement>("#color")!
const themeBtn = main.querySelector<HTMLButtonElement>("#theme")!
const reset = main.querySelector("#reset")!
const setDark = (dark: boolean) => {
  document.documentElement.dataset.theme = dark ? "dark" : "light"
  themeBtn.textContent = dark ? "☀️  Light" : "🌙  Dark"
}
colorSelect.addEventListener("change", () => {
  document.documentElement.dataset.color = colorSelect.value
})
themeBtn.addEventListener("click", () => {
  setDark(document.documentElement.dataset.theme !== "dark")
})
reset.addEventListener("click", () => {
  colorSelect.value = "strawberry"
  delete document.documentElement.dataset.color
  setDark(false)
})
main.querySelectorAll("article").forEach((card, i) => {
  const controls = Array.from(card.querySelectorAll<HTMLElement>(".demo > *"))
  const code = card.querySelector("pre")!
  const button = card.querySelector("button")!
  function update() {
    for (const control of controls) control.setAttribute("motion", select.value)
    showExample()
  }
  function showExample() {
    const examples = controls.map((control) => {
      const example = control.cloneNode(true) as HTMLElement
      if ("checked" in control) example.toggleAttribute("checked", Boolean(control.checked))
      if ("value" in control && control.localName === "cel-select")
        example.setAttribute("value", String(control.value))
      return example.outerHTML
    })
    code.textContent = `import "@cel-ui/core/${controls[0]!.localName.slice(4)}"\n\n${examples.join("\n")}`
  }
  button.addEventListener("click", () => {
    code.hidden = !code.hidden
    button.setAttribute("aria-expanded", String(!code.hidden))
    button.setAttribute("aria-label", `${code.hidden ? "Show" : "Hide"} ${studies[i]![0]} code`)
  })
  select.addEventListener("change", update)
  reset.addEventListener("click", () => {
    select.value = "playful"
    card.querySelector("form")!.reset()
    if (!code.hidden) button.click()
    update()
  })
  card.addEventListener("change", showExample)
  const openBtn = card.querySelector("[data-open-dialog]")
  const dialog = card.querySelector<HTMLElement & { show: () => void; close: () => void }>(
    "cel-dialog",
  )
  openBtn?.addEventListener("click", () => dialog?.show())
  card.querySelector("[data-close-dialog]")?.addEventListener("click", () => dialog?.close())
  update()
})
