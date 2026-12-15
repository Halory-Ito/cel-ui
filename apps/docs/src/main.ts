import "@cel-ui/core/register"
import "@cel-ui/core/theme.css"
import "./style.css"

const heart =
  '<svg slot="icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21 3.6 12.8C-2 6.6 6.1-1 12 5.5 17.9-1 26 6.6 20.4 12.8Z"/></svg>'
const moon =
  '<svg slot="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>'
const copyIcon =
  '<svg slot="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="3"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'

const palettes = [
  ["strawberry", "#ffabc1"],
  ["mint", "#74cfc6"],
  ["lavender", "#c4b0ff"],
  ["peach", "#ffb997"],
  ["sky", "#93d5ff"],
  ["lemon", "#ffe28a"],
] as const

const components = [
  {
    name: "Button",
    tag: "button",
    principle: "Squash & Stretch",
    preview: `<cel-button>Press me</cel-button><cel-button>${heart}Like</cel-button>`,
    code: `import "@cel-ui/core/button"\n\n<cel-button>Press me</cel-button>`,
  },
  {
    name: "Switch",
    tag: "switch",
    principle: "Anticipation",
    preview: `<cel-switch aria-label="Sound" checked></cel-switch>`,
    code: `import "@cel-ui/core/switch"\n\n<cel-switch checked>Sound</cel-switch>`,
  },
  {
    name: "Checkbox",
    tag: "checkbox",
    principle: "Secondary Action",
    preview: `<cel-checkbox checked>Remember me</cel-checkbox>`,
    code: `import "@cel-ui/core/checkbox"\n\n<cel-checkbox checked>Remember me</cel-checkbox>`,
  },
  {
    name: "Select",
    tag: "select",
    principle: "Follow Through",
    preview: `<cel-select aria-label="Flavor"><cel-option value="peach">Peach</cel-option><cel-option value="matcha">Matcha</cel-option><cel-option value="milk">Milk tea</cel-option></cel-select>`,
    code: `import "@cel-ui/core/select"\n\n<cel-select>\n  <cel-option value="peach">Peach</cel-option>\n  <cel-option value="matcha">Matcha</cel-option>\n</cel-select>`,
  },
  {
    name: "Card",
    tag: "card",
    principle: "Squash & Stretch",
    preview: `<cel-card style="max-width:220px"><strong slot="header">Mochi Card</strong>Hover to inflate, leave to squash.</cel-card>`,
    code: `import "@cel-ui/core/card"\n\n<cel-card>\n  <strong slot="header">Mochi Card</strong>\n  Hover to inflate, leave to squash.\n</cel-card>`,
  },
  {
    name: "Badge",
    tag: "badge",
    principle: "Squash & Stretch",
    preview: `<cel-badge>Strawberry</cel-badge><cel-badge variant="mint">Mint</cel-badge><cel-badge variant="lavender">Taro</cel-badge>`,
    code: `import "@cel-ui/core/badge"\n\n<cel-badge>Strawberry</cel-badge>\n<cel-badge variant="mint">Mint</cel-badge>`,
  },
  {
    name: "Input",
    tag: "input",
    principle: "Focus Bounce",
    preview: `<cel-input aria-label="Search" placeholder="Type something..." clearable></cel-input>`,
    code: `import "@cel-ui/core/input"\n\n<cel-input placeholder="Type..." clearable></cel-input>`,
  },
  {
    name: "Accordion",
    tag: "accordion",
    principle: "Follow Through",
    preview: `<cel-accordion style="width:100%"><span slot="summary">Tap to expand</span>Smooth grid reveal with elastic chevron.</cel-accordion>`,
    code: `import "@cel-ui/core/accordion"\n\n<cel-accordion>\n  <span slot="summary">Tap to expand</span>\n  Smooth grid reveal.\n</cel-accordion>`,
  },
  {
    name: "Tabs",
    tag: "tabs",
    principle: "Anticipation & Slide",
    preview: `<cel-tabs value="a" style="text-align:center"><button type="button" slot="tab" data-value="a">Mochi</button><button type="button" slot="tab" data-value="b">Dango</button><div data-panel="a">Soft rice cake</div><div data-panel="b">Sweet skewers</div></cel-tabs>`,
    code: `import "@cel-ui/core/tabs"\n\n<cel-tabs value="a">\n  <button type="button" slot="tab" data-value="a">Mochi</button>\n  <button type="button" slot="tab" data-value="b">Dango</button>\n</cel-tabs>`,
  },
  {
    name: "Tooltip",
    tag: "tooltip",
    principle: "Pop-in Overshoot",
    preview: `<cel-tooltip content="Kawaii elastic tooltip!"><cel-button>Hover me</cel-button></cel-tooltip>`,
    code: `import "@cel-ui/core/tooltip"\n\n<cel-tooltip content="Hello!">\n  <cel-button>Hover me</cel-button>\n</cel-tooltip>`,
  },
  {
    name: "Dialog",
    tag: "dialog",
    principle: "Scale Pop & Squash",
    preview: `<cel-button data-demo-dialog>Open dialog</cel-button>`,
    code: `import "@cel-ui/core/dialog"\n\n<cel-dialog open>\n  <span slot="header">Hello</span>\n  Native top-layer dialog.\n</cel-dialog>`,
  },
  {
    name: "Toast",
    tag: "toast",
    principle: "Arc & Squash",
    preview: `<cel-button data-demo-toast>Show toast</cel-button>`,
    code: `import "@cel-ui/core/toast"\n\n<cel-toast open>Saved with mochi!</cel-toast>`,
  },
  {
    name: "Fab",
    tag: "fab",
    principle: "Arc & Follow Through",
    preview: `<cel-fab style="margin-top:36px"><cel-button icon-only color="mint" aria-label="Like">${heart}</cel-button><cel-button icon-only color="lavender" aria-label="Copy">${copyIcon}</cel-button><cel-button icon-only color="peach" aria-label="Theme">${moon}</cel-button></cel-fab>`,
    code: `import "@cel-ui/core/fab"\n\n<cel-fab>\n  <cel-button icon-only>A</cel-button>\n  <cel-button icon-only>B</cel-button>\n</cel-fab>`,
  },
  {
    name: "Popover",
    tag: "popover",
    principle: "Arc & Staging",
    preview: `<cel-popover><cel-button slot="trigger">Toggle popover</cel-button><strong>Arc popover</strong><br>Gentle swing-in from trigger.</cel-popover>`,
    code: `import "@cel-ui/core/popover"\n\n<cel-popover>\n  <cel-button slot="trigger">Open</cel-button>\n  Popover content\n</cel-popover>`,
  },
  {
    name: "Radio",
    tag: "radio",
    principle: "Anticipation",
    preview: `<cel-radio-group aria-label="Speed" name="speed" value="slow"><cel-radio value="slow">Slow</cel-radio><cel-radio value="fast">Fast</cel-radio></cel-radio-group>`,
    code: `import "@cel-ui/core/radio"\n\n<cel-radio-group aria-label="Speed" name="speed" value="slow"><cel-radio value="slow">Slow</cel-radio><cel-radio value="fast">Fast</cel-radio></cel-radio-group>`,
  },
  {
    name: "Slider",
    tag: "slider",
    principle: "Squash & Stretch",
    preview: `<cel-slider aria-label="Volume" name="volume" value="65"></cel-slider>`,
    code: `import "@cel-ui/core/slider"\n\n<cel-slider aria-label="Volume" name="volume" value="65"></cel-slider>`,
  },
  {
    name: "SegmentedControl",
    tag: "segmented-control",
    principle: "Timing",
    preview: `<cel-segmented-control aria-label="View" value="day"><button type="button" value="day">Day</button><button type="button" value="week">Week</button></cel-segmented-control>`,
    code: `import "@cel-ui/core/segmented-control"\n\n<cel-segmented-control aria-label="View" value="day"><button type="button" value="day">Day</button><button type="button" value="week">Week</button></cel-segmented-control>`,
  },
  {
    name: "Progress",
    tag: "progress",
    principle: "Slow In & Slow Out",
    preview: `<cel-progress aria-label="Upload" value="68"></cel-progress>`,
    code: `import "@cel-ui/core/progress"\n\n<cel-progress aria-label="Upload" value="68"></cel-progress>`,
  },
  {
    name: "Spinner",
    tag: "spinner",
    principle: "Timing",
    preview: `<cel-spinner aria-label="Loading"></cel-spinner>`,
    code: `import "@cel-ui/core/spinner"\n\n<cel-spinner aria-label="Loading"></cel-spinner>`,
  },
  {
    name: "Skeleton",
    tag: "skeleton",
    principle: "Staging",
    preview: `<cel-skeleton></cel-skeleton>`,
    code: `import "@cel-ui/core/skeleton"\n\n<cel-skeleton></cel-skeleton>`,
  },
  {
    name: "DropdownMenu",
    tag: "dropdown-menu",
    principle: "Staging",
    preview: `<cel-dropdown-menu><cel-button slot="trigger">Actions ▾</cel-button><button type="button">Edit</button><button type="button">Duplicate</button></cel-dropdown-menu>`,
    code: `import "@cel-ui/core/button"\nimport "@cel-ui/core/dropdown-menu"\n\n<cel-dropdown-menu><cel-button slot="trigger">Actions ▾</cel-button><button type="button">Edit</button><button type="button">Duplicate</button></cel-dropdown-menu>`,
  },
  {
    name: "Drawer",
    tag: "drawer",
    principle: "Follow Through",
    preview: `<cel-drawer aria-label="Settings"><cel-button slot="trigger">Settings</cel-button><span slot="header">Settings</span><cel-switch>Sound</cel-switch></cel-drawer>`,
    code: `import "@cel-ui/core/drawer"\n\n<cel-drawer aria-label="Settings"><cel-button slot="trigger">Settings</cel-button><span slot="header">Settings</span><cel-switch>Sound</cel-switch></cel-drawer>`,
  },
  {
    name: "Avatar",
    tag: "avatar",
    principle: "Appeal",
    preview: `<cel-avatar>CE</cel-avatar>`,
    code: `import "@cel-ui/core/avatar"\n\n<cel-avatar>CE</cel-avatar>`,
  },
  {
    name: "Textarea",
    tag: "textarea",
    principle: "Slow In & Slow Out",
    preview: `<cel-textarea name="notes" aria-label="Notes" rows="3" placeholder="Write a note…"></cel-textarea>`,
    code: `import "@cel-ui/core/textarea"\n\n<cel-textarea name="notes" aria-label="Notes" rows="3" placeholder="Write a note…"></cel-textarea>`,
  },
]

const faqs = [
  [
    "Why native Web Components?",
    "Every cel-ui component works in Astro, React, Vue, Svelte, or plain HTML with zero framework lock-in and zero runtime dependencies.",
  ],
  [
    "How small is the bundle?",
    "Individual components range from 1.1 KB to 3.0 KB gzip. Importing all 11 components together is under 9 KB gzip.",
  ],
  [
    "Can I own the source code like shadcn/ui?",
    "Yes! Run `npx @cel-ui/cli@latest add button select` to copy clean TypeScript component sources directly into your project.",
  ],
  [
    "How do built-in colors and Dark Mode work?",
    'Import `@cel-ui/core/theme.css` and set `data-theme="dark"` or `data-color="mint"` on `<html>`, or pass `color="peach"` to any individual component.',
  ],
]

const app = document.querySelector("#app")!
app.innerHTML = `
<nav class="nav">
  <div class="wrap nav-inner">
    <a class="brand" href="#">
      <svg viewBox="0 0 40 40" width="32" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path fill="#fff" d="M3 25 22 16 37 23 18 34Z"/><path fill="#8bd8ce" d="M3 19 22 10 37 17 18 28Z"/><path fill="#ffabc1" d="M3 13 22 4 37 11 18 22Z"/></svg>
      cel-ui
      <cel-badge>v0.1.1</cel-badge>
    </a>
    <div class="nav-links">
      <a href="#principles">Principles</a>
      <a href="#components">Components</a>
      <a href="#faq">FAQ</a>
      <a href="https://github.com/Halory-Ito/cel-ui" target="_blank" rel="noreferrer">GitHub</a>
    </div>
    <div class="nav-actions">
      <div class="swatches" role="group" aria-label="Color palette">
        ${palettes
          .map(
            ([name, hex], i) =>
              `<button class="swatch" type="button" data-swatch="${name}" aria-label="${name}" aria-pressed="${i === 0}" style="background:${hex}"></button>`,
          )
          .join("")}
      </div>
      <cel-tooltip content="Toggle dark mode" placement="bottom">
        <cel-button id="theme-toggle" icon-only aria-label="Toggle dark mode">${moon}</cel-button>
      </cel-tooltip>
    </div>
  </div>
</nav>

<main class="wrap">
  <section class="hero">
    <div class="hero-badges">
      <cel-badge>Zero Dependencies</cel-badge>
      <cel-badge variant="mint">${components.length} Components</cel-badge>
      <cel-badge variant="lavender">~9 KB Gzip All-in</cel-badge>
      <cel-badge variant="neutral">Built with cel-ui</cel-badge>
    </div>
    <h1>Web Components with a <span>mochi</span> soul.</h1>
    <p>Inspired by the 12 Principles of Animation. Soft Kawaii Playful Motion with elastic overshoot, anticipation, and squash &amp; stretch — built on native Web Components.</p>
    <div class="hero-cta">
      <cel-button id="cta-explore">Explore Components</cel-button>
      <cel-button id="cta-quickstart" color="mint">Quick Start</cel-button>
    </div>
    <div class="install-box">
      <cel-tabs value="cli">
        <button type="button" slot="tab" data-value="cli">CLI (Copy Source)</button>
        <button type="button" slot="tab" data-value="npm">npm Package</button>
        <div data-panel="cli">
          <div class="cmd">
            <code>npx @cel-ui/cli@latest add button select</code>
            <cel-tooltip content="Copy command">
              <cel-button icon-only data-copy="npx @cel-ui/cli@latest add button select" aria-label="Copy CLI command">${copyIcon}</cel-button>
            </cel-tooltip>
          </div>
        </div>
        <div data-panel="npm">
          <div class="cmd">
            <code>npm install @cel-ui/core</code>
            <cel-tooltip content="Copy command">
              <cel-button icon-only data-copy="npm install @cel-ui/core" aria-label="Copy npm command">${copyIcon}</cel-button>
            </cel-tooltip>
          </div>
        </div>
      </cel-tabs>
    </div>
  </section>

  <section id="principles" class="section">
    <div class="section-head">
      <div>
        <h2>12 Principles in Action</h2>
        <p>Every interaction uses <code>cubic-bezier(0.34, 1.56, 0.64, 1)</code> for soft, responsive feedback.</p>
      </div>
      <cel-select id="motion-mode" aria-label="Motion intensity">
        <cel-option value="playful" selected>Playful motion</cel-option>
        <cel-option value="subtle">Subtle motion</cel-option>
        <cel-option value="none">No motion</cel-option>
      </cel-select>
    </div>
    <div class="grid">
      <cel-card>
        <strong slot="header">Squash &amp; Stretch</strong>
        Buttons compress on press and rebound elastically; cards inflate on hover and squash softly on exit.
        <cel-badge slot="footer">Button · Card · Badge</cel-badge>
      </cel-card>
      <cel-card>
        <strong slot="header">Anticipation</strong>
        Switches compress their thumb before gliding across the track; tabs launch their indicator pill with elastic momentum.
        <cel-badge slot="footer" variant="mint">Switch · Tabs</cel-badge>
      </cel-card>
      <cel-card>
        <strong slot="header">Secondary Action &amp; Follow Through</strong>
        Checkmarks bloom 40ms after the box settles; dropdown options cascade in and dialogs squash smoothly as they fade out.
        <cel-badge slot="footer" variant="lavender">Checkbox · Select · Dialog</cel-badge>
      </cel-card>
    </div>
  </section>

  <section id="components" class="section">
    <div class="section-head">
      <div>
        <h2>Component Gallery</h2>
        <p>Every component on this page is a live <code>@cel-ui/core</code> custom element.</p>
      </div>
      <cel-input id="filter" aria-label="Filter components" placeholder="Filter components..." clearable></cel-input>
    </div>
    <div class="grid" id="gallery">
      ${components
        .map(
          (c) => `
      <cel-card data-component="${c.name.toLowerCase()} ${c.principle.toLowerCase()}">
        <div slot="header" style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <span>${c.name}</span>
          <cel-badge variant="neutral">${c.principle}</cel-badge>
        </div>
        <cel-tabs value="preview">
          <button type="button" slot="tab" data-value="preview">Preview</button>
          <button type="button" slot="tab" data-value="code">Code</button>
          <div data-panel="preview"><div class="stage">${c.preview}</div></div>
          <div data-panel="code"><pre class="code-block">${c.code.replaceAll("<", "&lt;")}</pre></div>
        </cel-tabs>
      </cel-card>`,
        )
        .join("")}
    </div>
  </section>

  <section id="faq" class="section">
    <div class="section-head">
      <div>
        <h2>FAQ</h2>
        <p>Built with <code>&lt;cel-accordion&gt;</code>.</p>
      </div>
    </div>
    <div class="faq-list">
      ${faqs
        .map(
          ([q, a], i) => `
      <cel-accordion ${i === 0 ? "open" : ""}>
        <span slot="summary">${q}</span>
        ${a}
      </cel-accordion>`,
        )
        .join("")}
    </div>
  </section>

  <footer>
    <span>cel-ui · MIT License · Built with @cel-ui/core</span>
    <div style="display:flex;gap:16px">
      <a href="https://github.com/Halory-Ito/cel-ui" target="_blank" rel="noreferrer">GitHub</a>
      <a href="https://www.npmjs.com/package/@cel-ui/core" target="_blank" rel="noreferrer">@cel-ui/core</a>
      <a href="https://www.npmjs.com/package/@cel-ui/cli" target="_blank" rel="noreferrer">@cel-ui/cli</a>
    </div>
  </footer>
</main>

<cel-dialog id="site-dialog">
  <span slot="header">Quick Start with cel-ui</span>
  <p style="margin:0 0 12px">Install the core package or copy standalone component sources with the CLI:</p>
  <pre class="code-block">npm install @cel-ui/core
import "@cel-ui/core/theme.css"
import "@cel-ui/core/button"</pre>
  <cel-button slot="footer" id="dialog-close">Got it</cel-button>
</cel-dialog>
<cel-toast id="site-toast"></cel-toast>
`

// Palette switcher
const swatches = app.querySelectorAll<HTMLButtonElement>("[data-swatch]")
swatches.forEach((btn) => {
  btn.addEventListener("click", () => {
    const color = btn.dataset.swatch!
    document.documentElement.dataset.color = color
    swatches.forEach((s) => s.setAttribute("aria-pressed", String(s === btn)))
  })
})

// Dark mode toggle
app.querySelector("#theme-toggle")?.addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme !== "dark"
  document.documentElement.dataset.theme = dark ? "dark" : "light"
})

// Explore & Dialog CTAs
app.querySelector("#cta-explore")?.addEventListener("click", () => {
  app.querySelector("#components")?.scrollIntoView({ behavior: "smooth" })
})

const dialog = app.querySelector<HTMLElement & { show: () => void; close: () => void }>(
  "#site-dialog",
)!
app.querySelector("#cta-quickstart")?.addEventListener("click", () => dialog.show())
app.querySelector("[data-demo-dialog]")?.addEventListener("click", () => dialog.show())
app.querySelector("#dialog-close")?.addEventListener("click", () => dialog.close())

// Copy command & Toast demo
const toast = app.querySelector<HTMLElement & { show: (msg?: string) => void }>("#site-toast")!
app.querySelector("[data-demo-toast]")?.addEventListener("click", () => {
  toast.show("✨ Saved with mochi arc!")
})
app.querySelectorAll<HTMLElement>("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", () => {
    navigator.clipboard?.writeText(btn.dataset.copy ?? "")
    toast.show("Copied to clipboard!")
  })
})

// Motion mode switcher
const motionSelect = app.querySelector<HTMLElement & { value: string }>("#motion-mode")!
motionSelect.addEventListener("change", () => {
  const mode = motionSelect.value
  app
    .querySelectorAll(
      components
        .map(({ tag }) => "cel-" + tag)
        .concat("cel-radio-group")
        .join(","),
    )
    .forEach((el) => el.setAttribute("motion", mode))
})

// Component gallery filter
const filterInput = app.querySelector<HTMLElement & { value: string }>("#filter")!
filterInput.addEventListener("input", () => {
  const q = filterInput.value.trim().toLowerCase()
  app.querySelectorAll<HTMLElement>("#gallery > [data-component]").forEach((card) => {
    card.hidden = Boolean(q) && !card.dataset.component!.includes(q)
  })
})
