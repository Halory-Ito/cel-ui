# cel-ui

[![CI](https://github.com/Halory-Ito/cel-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/Halory-Ito/cel-ui/actions/workflows/ci.yml)

Native Web Components inspired by the 12 principles of animation. Choose individual elements, use the motion helpers on ordinary DOM nodes, or install editable TypeScript sources with the CLI.

受十二条动画原则启发的原生 Web Components 组件库。当前提供 24 组组件和独立动画工具。名称取自动画制作中使用的透明赛璐珞片（animation cel），项目灵感来自 [comimi](https://github.com/yui540/comimi)。

## 组件目录

- 表单与选择：Input、Textarea、Slider、Radio（含 RadioGroup）、SegmentedControl、Switch、Checkbox、Select
- 基础与展示：Button、Fab、Card、Badge、Avatar、Accordion、Tabs
- 浮层与反馈：Tooltip、Popover、Dialog、Drawer、DropdownMenu、Toast、Progress、Spinner、Skeleton

## Quick start

Clone this repository with Node.js 24 and pnpm 10.32.1 installed. Run `pnpm install --frozen-lockfile` and `pnpm dev` to open the Playground. Use `pnpm cli list` to browse the source registry.

See the [component guide](packages/cel-ui/README.md), [CLI guide](packages/cli/README.md) and [contributing guide](CONTRIBUTING.md). Released under the [MIT license](LICENSE).

## 按需安装源码

```sh
npx @cel-ui/cli@latest add button select
```

在仓库根目录运行 `pnpm cli list` 查看可用项，用 `pnpm cli add button select --dry-run` 预览安装文件。安装源码后，目标项目无需依赖 cel-ui 运行时。

CLI 的本地使用、冲突处理和静态 Registry 配置见 [CLI 使用说明](packages/cli/README.md)。使用 `pnpm build:registry` 生成静态文件，`pnpm test:cli` 运行分发测试。

## 使用组件

```sh
npm install @cel-ui/core
```

在 Playground 的 TypeScript 入口按需注册，也可以用 `import "@cel-ui/core/register"` 一次注册全部组件。根入口只导出组件类和工具。

```ts
import "@cel-ui/core/button"
import "@cel-ui/core/switch"
import "@cel-ui/core/checkbox"
import "@cel-ui/core/select"
import "@cel-ui/core/card"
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
