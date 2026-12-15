import assert from "node:assert/strict"
import { test } from "node:test"
import { launchBrowser } from "./browser.mjs"

test("motion entry loads without a DOM", async () => {
  const motion = await import("../packages/cel-ui/dist/motion.js")
  assert.equal(typeof motion.squash, "function")
})

test("browser lifecycle and feedback", async (t) => {
  const browser = await launchBrowser()
  t.after(() => browser.close())
  await t.test("production playground keeps registrations and works on mobile", async () => {
    const demo = await browser.newPage({ reducedMotion: "no-preference" })
    demo.setDefaultTimeout(3500)
    const errors = []
    demo.on("pageerror", (error) => errors.push(error.message))
    await demo.route("https://demo.test/**", (route) => {
      const path = new URL(route.request().url()).pathname
      if (path !== "/" && !/^\/assets\/[\w-]+\.(css|js)$/.test(path)) return route.abort()
      return route.fulfill({ path: "apps/playground/dist" + (path === "/" ? "/index.html" : path) })
    })
    await demo.goto("https://demo.test/")
    const icon = demo.getByRole("button", { name: "Add", exact: true })
    await icon.click()
    const bounds = await icon.boundingBox()
    assert.equal(bounds.width, bounds.height)
    await demo.getByRole("button", { name: "Like", exact: true }).press("Enter")
    const flavor = demo.getByRole("combobox", { name: "Flavor" })
    const arrowCentered = () =>
      flavor.evaluate((button) => {
        const arrow = button.querySelector("svg").getBoundingClientRect()
        const box = button.getBoundingClientRect()
        return Math.abs(arrow.y + arrow.height / 2 - box.y - box.height / 2) < 0.1
      })
    assert.ok(await arrowCentered())
    await flavor.click()
    assert.ok(await arrowCentered())
    assert.equal(await demo.getByRole("option", { name: "Berry", exact: true }).isDisabled(), true)
    await demo.getByRole("option", { name: "Matcha" }).click()
    await flavor.press("ArrowDown")
    await flavor.press("Escape")
    assert.equal(await flavor.textContent(), "Matcha")
    await demo.getByRole("button", { name: "Show Select code" }).click()
    assert.match(await demo.locator("pre:visible").innerText(), /value="matcha"/)
    await demo.getByRole("button", { name: "Hide Select code" }).click()
    await demo.locator("cel-card").hover()
    const card = demo.locator("cel-card")
    const enlarged = await card.evaluate(async (host) => {
      const base = host.shadowRoot.firstElementChild
      await Promise.all(base.getAnimations().map((a) => a.finished))
      return base.getBoundingClientRect().width / host.getBoundingClientRect().width
    })
    assert.ok(enlarged > 1.03)
    await demo.mouse.move(1, 1)
    const compressed = await card.evaluate((host) => {
      const base = host.shadowRoot.firstElementChild
      for (const a of base.getAnimations()) {
        a.pause()
        a.currentTime = 85
      }
      const rect = base.getBoundingClientRect(),
        outer = host.getBoundingClientRect()
      return (
        rect.height < outer.height * 0.98 &&
        Math.abs(rect.y + rect.height / 2 - outer.y - outer.height / 2) < 0.1
      )
    })
    assert.ok(compressed, "card should compress vertically around its center on leave")
    assert.equal(
      await demo
        .locator("cel-card")
        .evaluate(
          (el) =>
            el.shadowRoot.querySelector("slot[name=header]").assignedElements()[0].textContent,
        ),
      "Strawberry mochi",
    )
    const inspectMotion = () =>
      demo.evaluate(() => {
        const style = (tag, part, pseudo = null) =>
          getComputedStyle(document.querySelector(tag).shadowRoot.querySelector(part), pseudo)
        return [
          style("cel-button", "span").transitionTimingFunction,
          style("cel-switch", "i").transitionTimingFunction,
          style("cel-checkbox", "span", "::after").transitionDelay,
        ]
      })
    const [press, slide, delay] = await inspectMotion()
    assert.match(press, /0\.34, 1\.56, 0\.64, 1/)
    assert.match(slide, /0\.34, 1\.56, 0\.64, 1/)
    assert.match(delay, /0\.04s/)
    await demo.emulateMedia({ reducedMotion: "reduce" })
    assert.deepEqual(await inspectMotion(), ["ease", "ease", "0s"])
    await demo.emulateMedia({ reducedMotion: "no-preference" })
    await demo.getByRole("button", { name: "Press me" }).click()
    await demo.getByRole("switch").click()
    await demo.getByRole("button", { name: "Show Switch code" }).click()
    assert.doesNotMatch(await demo.locator("pre:visible").innerText(), /checked/)
    await demo.selectOption("select", "none")
    await demo.setViewportSize({ width: 360, height: 760 })
    await demo.getByRole("checkbox").click()
    assert.equal(await demo.evaluate(() => document.getAnimations().length), 0)
    assert.equal(
      await demo.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    )
    await demo.locator("#reset").click()
    assert.equal(await flavor.textContent(), "Peach")
    assert.equal(await demo.getByRole("checkbox").isChecked(), true)
    assert.equal(await demo.getByRole("switch").isChecked(), true)
    assert.deepEqual(errors, [])
    await demo.close()
  })
  const page = await browser.newPage({ reducedMotion: "no-preference" })
  await page.route("https://cel.test/**", (route) => {
    const file = new URL(route.request().url()).pathname
    if (file === "/")
      return route.fulfill({ contentType: "text/html", body: "<!doctype html><body></body>" })
    if (!/^\/[\w-]+\.js$/.test(file)) return route.abort()
    return route.fulfill({ path: "packages/cel-ui/dist" + file, contentType: "text/javascript" })
  })
  await page.goto("https://cel.test/")
  page.setDefaultTimeout(5000)
  await t.test("registration, keyboard, form state and disabled controls", async () => {
    await page.evaluate(async () => {
      await import("/index.js")
      if (customElements.get("cel-button")) throw Error("root registered components")
      await import("/button.js")
      if (!customElements.get("cel-button") || customElements.get("cel-switch"))
        throw Error("wrong registration")
      await import("/register.js")
      document.body.innerHTML =
        '<form><cel-switch name="enabled" checked>Power</cel-switch><cel-checkbox name="agree" required value="yes">Agree</cel-checkbox><cel-button type="reset">Reset</cel-button></form>'
    })
    const toggle = page.getByRole("switch", { name: "Power" })
    const box = page.getByRole("checkbox", { name: "Agree" })
    const formState = () =>
      page.evaluate(() => {
        const form = document.forms[0]
        return [form.checkValidity(), Object.fromEntries(new FormData(form))]
      })
    assert.deepEqual(await formState(), [false, { enabled: "on" }])
    await toggle.press("Space", { timeout: 3000 })
    await box.press("Space", { timeout: 3000 })
    assert.deepEqual(await formState(), [true, { agree: "yes" }])
    await page.getByRole("button", { name: "Reset" }).press("Enter", { timeout: 3000 })
    assert.deepEqual(await formState(), [false, { enabled: "on" }])
    await page.evaluate(() => {
      const el = document.querySelector("cel-switch")
      el.disabled = true
      el.click()
      if (!el.checked) throw Error("disabled toggle changed")
    })
    assert.deepEqual(await formState(), [false, {}])
    await page.evaluate(() => document.body.replaceChildren())
  })
  await t.test("choice and field controls submit, validate and reset", async () => {
    await page.evaluate(() => {
      document.body.innerHTML = `<form>
        <cel-radio-group name="speed" value="a"><cel-radio value="a">A</cel-radio><cel-radio disabled value="b">B</cel-radio><cel-radio value="c">C</cel-radio></cel-radio-group>
        <cel-segmented-control name="view" value="day"><button value="day">Day</button><button value="week">Week</button></cel-segmented-control>
        <cel-slider name="volume" value="30"></cel-slider>
        <cel-textarea required name="notes"></cel-textarea>
      </form>`
    })
    const state = () =>
      page.evaluate(() => [
        document.forms[0].checkValidity(),
        Object.fromEntries(new FormData(document.forms[0])),
      ])
    const initial = [false, { speed: "a", view: "day", volume: "30", notes: "" }]
    assert.deepEqual(await state(), initial)
    await page.getByRole("radio", { name: "A", exact: true }).press("ArrowRight")
    await page.getByRole("radio", { name: "Week" }).click()
    await page.getByRole("slider").press("ArrowRight")
    await page.getByRole("textbox").fill("hello")
    assert.deepEqual(await state(), [
      true,
      { speed: "c", view: "week", volume: "31", notes: "hello" },
    ])
    await page.evaluate(() => document.forms[0].reset())
    assert.deepEqual(await state(), initial)
  })
  await t.test("menu keyboard navigation and modal dismissal", async () => {
    await page.evaluate(() => {
      document.body.innerHTML = `<cel-dropdown-menu><cel-button slot="trigger">Actions</cel-button><button>Edit</button><button>Copy</button></cel-dropdown-menu>
      <cel-drawer aria-label="Settings"><button slot="trigger">Open</button>Content</cel-drawer>`
    })
    const trigger = page.getByRole("button", { name: "Actions" })
    await trigger.click()
    assert.equal(await page.getByRole("menu").isVisible(), true)
    await trigger.click()
    assert.equal(await page.getByRole("menu").isVisible(), false)
    await trigger.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Copy")
    await page.keyboard.press("Escape")
    assert.equal(await trigger.evaluate((el) => el.matches(":focus")), true)
    await page.getByRole("button", { name: "Open" }).click()
    const panel = page.getByRole("dialog", { name: "Settings" })
    await panel.waitFor()
    await page.keyboard.press("Escape")
    await panel.waitFor({ state: "hidden" })
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Open")
  })
  await t.test("select validates, submits, resets and tracks options", async () => {
    await page.evaluate(async () => {
      await import("/register.js")
      document.body.innerHTML =
        '<form><cel-select aria-label="Size" name="size" required><option value="">Choose</option><option value="s">Small</option></cel-select></form>'
      const form = document.forms[0]
      if (form.checkValidity()) throw Error("missing required value")
      const el = form.querySelector("cel-select")
      el.append(new Option("Large", "l"))
      for (const name of ["input", "change"])
        el.addEventListener(name, () => (el.dataset.events = (el.dataset.events ?? "") + name))
    })
    const field = page.getByRole("combobox", { name: "Size" })
    await field.press("Enter", { timeout: 3000 })
    await field.press("End")
    await field.press("Enter")
    await page.evaluate(() => {
      const form = document.forms[0]
      const el = form.querySelector("cel-select")
      if (
        !form.checkValidity() ||
        new FormData(form).get("size") !== "l" ||
        el.dataset.events !== "inputchange"
      )
        throw Error("incorrect form state or events")
      el.disabled = true
      if (new FormData(form).has("size")) throw Error("disabled select submitted")
      el.disabled = false
      form.reset()
      if (el.value !== "" || form.checkValidity()) throw Error("incorrect reset")
      form.remove()
    })
  })
  await t.test("rapid reversal, event order, reconnect and form submission", async () => {
    await page.evaluate(async () => {
      await import("/register.js")
      const form = document.createElement("form")
      form.innerHTML =
        '<cel-checkbox required name="ok">Agree</cel-checkbox><cel-button type="submit">Save</cel-button>'
      document.body.append(form)
      const [box, submit] = form.children
      const events = []
      for (const type of ["input", "change"]) form.addEventListener(type, () => events.push(type))
      let submissions = 0
      form.addEventListener("submit", (event) => {
        event.preventDefault()
        submissions++
      })
      submit.click()
      await Promise.resolve()
      if (submissions) throw Error("required checkbox ignored")
      box.checked = true
      if (events.length) throw Error("programmatic change emitted input")
      box.remove()
      form.prepend(box)
      box.click()
      box.click()
      if (events.join() !== "input,change,input,change" || !box.checked)
        throw Error("incorrect events after reconnect")
      box.setAttribute("motion", "none")
      if (box.shadowRoot.getAnimations().length) throw Error("motion did not stop")
      submit.addEventListener("click", (event) => event.preventDefault(), { once: true })
      submit.click()
      await Promise.resolve()
      if (submissions) throw Error("canceled submit")
      submit.click()
      await Promise.resolve()
      if (submissions !== 1) throw Error("expected exactly one submission")
      form.remove()
    })
  })
  await page.evaluate(async () => {
    const { CelElement, define, adoptStyles } = await import("/index.js")
    const { squash, anticipate, followThrough, stop } = await import("/motion.js")
    let clicks = 0
    class Probe extends CelElement {
      constructor() {
        super()
        adoptStyles(this.root, ":host {display:block}")
        adoptStyles(this.root, ":host {display:block}")
      }
      onConnect(signal) {
        this.addEventListener(
          "click",
          () => {
            clicks++
            squash(this, { signal, duration: 10000 })
          },
          { signal },
        )
      }
    }
    define("cel-probe", Probe)
    define("cel-probe", Probe)
    let conflict = false
    try {
      define("cel-probe", class extends HTMLElement {})
    } catch {
      conflict = true
    }
    if (!conflict) throw Error("silent registration conflict")
    const el = new Probe()
    document.body.append(el)
    if (el.shadowRoot.adoptedStyleSheets.length !== 1) throw Error("duplicate sheet")
    el.click()
    const [press] = el.getAnimations()
    el.remove()
    if (press.playState !== "idle") throw Error("animation survived disconnect")
    document.body.append(el)
    el.click()
    if (clicks !== 2) throw Error("duplicate listener")
    el.style.transform = "rotate(10deg)"
    const first = anticipate(el)
    const second = followThrough(el)
    await Promise.resolve()
    if (first.playState !== "idle" || el.getAnimations().length !== 1)
      throw Error("overlapping effects")
    stop(el)
    if (second.playState !== "idle") throw Error("stop failed")
    if (squash(el, { intensity: 0 }) !== null) throw Error("zero intensity")
    await squash(el).finished
    if (getComputedStyle(el).transform === "none" || el.getAnimations().length)
      throw Error("transform lost")
    squash(el, { duration: 10000 })
  })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.waitForFunction(() => !document.getAnimations().length, undefined, { timeout: 2000 })
  assert.equal(
    await page.evaluate(async () => {
      const { squash } = await import("/motion.js")
      return squash(document.body) === null
    }),
    true,
  )
})
