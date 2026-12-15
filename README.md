# cel-ui

[![CI](https://github.com/Halory-Ito/cel-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/Halory-Ito/cel-ui/actions/workflows/ci.yml)

Native Web Components inspired by the 12 principles of animation. Choose individual elements, use the motion helpers on ordinary DOM nodes, or install editable TypeScript sources with the CLI.

受十二条动画原则启发的原生 Web Components 组件库。当前提供 Button、Switch、Checkbox、Select、Card 和独立动画工具。名称取自动画制作中使用的透明赛璐珞片（animation cel），项目灵感来自 [comimi](https://github.com/yui540/comimi)。

## Quick start

Clone this repository with Node.js 24 and pnpm 10.32.1 installed. Run `pnpm install --frozen-lockfile` and `pnpm dev` to open the Playground. Use `pnpm cli list` to browse the source registry.

See the [component guide](packages/cel-ui/README.md), [CLI guide](packages/cli/README.md) and [contributing guide](CONTRIBUTING.md). Released under the [MIT license](LICENSE).

## 按需安装源码

在仓库根目录运行 `pnpm cli list` 查看可用项，用 `pnpm cli add button select --dry-run` 预览安装文件。安装源码后，目标项目无需依赖 cel-ui 运行时。

CLI 的本地使用、冲突处理和静态 Registry 配置见 [CLI 使用说明](packages/cli/README.md)。使用 `pnpm build:registry` 生成静态文件，`pnpm test:cli` 运行分发测试。

## 使用组件

在 Playground 的 TypeScript 入口按需注册，也可以用 `import "cel-ui/register"` 一次注册全部组件。根入口只导出组件类和工具。

```ts
import "cel-ui/button"
import "cel-ui/switch"
import "cel-ui/checkbox"
import "cel-ui/select"
import "cel-ui/card"
```

```html
<form>
  <cel-switch name="sound" checked>声音</cel-switch>
  <cel-checkbox name="confirm" required>确认设置</cel-checkbox>
  <cel-button type="submit" motion="subtle">保存</cel-button>
</form>
```

按钮默认使用普通按钮行为，支持 `type="reset"` 和 `type="submit"`。开关与复选框通过 `.checked` 读取当前状态，`checked` 属性指定重置后的默认状态。用户切换时依次触发 `input` 和 `change`。请提供插槽文本或 `aria-label`。

以上三个组件均支持 `disabled` 和 `motion`（默认 `playful`、`subtle`、`none`）。可用 `--cel-accent`、`--cel-ink`、`--cel-focus` 和 `::part(base)`、`::part(face)` 自定义外观。

### 图标按钮

```html
<cel-button><span slot="icon" aria-hidden="true">♥</span>收藏</cel-button>
<cel-button icon-only aria-label="新增"><span slot="icon" aria-hidden="true">＋</span></cel-button>
```

前置图标使用 `slot="icon"`，后置图标使用 `slot="end-icon"`。可直接传入 SVG。纯图标按钮请设置 `aria-label`。

### Select 和 Card

```html
<cel-select name="flavor" aria-label="口味" placeholder="请选择" required>
  <cel-option value="peach">蜜桃</cel-option>
  <cel-option value="matcha">抹茶</cel-option>
  <cel-option value="berry" disabled>莓果</cel-option>
</cel-select>

<cel-card>
  <strong slot="header">草莓大福</strong>
  柔软糯米皮与新鲜草莓。
  <small slot="footer">いちご大福</small>
</cel-card>
```

`cel-ui/select` 会同时注册 `cel-option`，也支持直接放入原生 `option`。使用不同的 value 标识选项。单选菜单需要浏览器支持 Popover API。方向键移动高亮，Home / End 跳到首尾，Enter 或空格确认，Esc 取消。通过 Select 的 `.value` 读取与修改当前值，`selected` 属性指定默认项。可通过 `::part(listbox)` 和 `::part(option)` 定制菜单。

Card 支持 media、header、默认正文和 footer 插槽。鼠标移入时原地放大，移出时纵向挤压后回弹。卡片本身不充当按钮。两种组件均支持 `motion="subtle"` 和 `motion="none"`。

## 组件与动画

浏览器入口 `cel-ui` 需要 HTMLElement，导入时不会注册元素。构造函数负责创建一次内部 DOM。每次连接时，基类会调用 `onConnect`，断开连接时会中止对应的信号。

```ts
import { CelElement, adoptStyles, define } from "cel-ui"
import { squash } from "cel-ui/motion"

class DemoPress extends CelElement {
  private button = document.createElement("button")

  constructor() {
    super()
    this.button.type = "button"
    this.button.append(document.createElement("slot"))
    this.root.append(this.button)
    adoptStyles(this.root, "button { font: inherit; }")
  }

  protected onConnect(signal: AbortSignal) {
    this.button.addEventListener("click", () => squash(this.button, { signal }), { signal })
  }
}

define("demo-press", DemoPress)
```

可在 Playground 中使用 `<demo-press>试一下</demo-press>`。同一名称和构造函数可重复注册，名称冲突会抛错。共享样式适用于固定的组件 CSS，动态主题请使用 CSS 变量。

`cel-ui/motion` 可单独用于普通 DOM 元素。`squash` 产生挤压回弹，`anticipate` 先向左蓄力再向右移动，`followThrough` 产生旋转余摆。三者都接受毫秒时长 `duration`、强度 `intensity`（0 到 1）和 `signal`。

同一目标的新反馈会取消前一次反馈并重新播放。`stop(element)` 仅停止本库启动的动画。效果采用叠加模式，结束后恢复原样。开启减少动态效果、时长或强度为零、缺少 WAAPI 时会跳过播放并返回 `null`，否则返回原生 Animation。业务状态应独立更新。

## 测试

`pnpm test` 构建组件库并运行 Node 和 Playwright 测试。Windows 默认使用标准路径下的 Edge，其他环境请先运行 `pnpm exec playwright install chromium`。`pnpm verify` 也包含这些测试。

### Tree Shaking 与体积预算

`pnpm test:bundle` 使用 npm 离线打包，将 tarball 解压到临时消费端，再用 Vite 分别构建每种引入方式。测试需要本机提供 npm、tar 和上述浏览器。它检查类型声明、保留的组件模块、实际注册结果以及包含共享依赖的完整入口体积。未使用的导入必须完全消除。

体积按压缩后的 JavaScript 再用 gzip 级别 9 计算，单位为字节。Core 上限为 2,000，Motion 为 3,000，单个自动注册组件为 3,500，五个组件全量注册为 5,500。每次测试会输出实测值和预算，超限时验证失败。

## 本地开发

使用 Node.js 22.12+（22.x）或 24+ 和 pnpm 10.32.1。在仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Playground 直接引用组件库源码，开发前无需构建。

| 命令               | 用途                                         |
| ------------------ | -------------------------------------------- |
| `pnpm lint`        | 使用 Oxlint 检查代码                         |
| `pnpm lint:fix`    | 应用 Oxlint 自动修复                         |
| `pnpm format`      | 使用 Oxfmt 格式化                            |
| `pnpm check`       | 检查代码与格式，不改写文件                   |
| `pnpm typecheck`   | 检查两个工作区的 TypeScript 类型             |
| `pnpm build`       | 生成 ESM、类型声明和 Playground 静态页面     |
| `pnpm test:bundle` | 验证独立消费端的 Tree Shaking、类型和体积    |
| `pnpm verify`      | 运行格式和代码检查、类型检查、构建及全部测试 |

## 目录

- `packages/cel-ui` 为组件库，根入口不执行自定义元素注册。
- `packages/cli` 提供源码安装命令与静态 Registry 生成器。
- `apps/playground` 为 Vite 开发环境。
