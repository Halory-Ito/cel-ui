# @cel-ui/cli

将指定组件和依赖的 TypeScript 源码复制到当前项目。默认使用随包附带的 Registry，可离线使用。

## 使用本地版本

在 cel-ui 仓库运行 `pnpm build`，然后在目标项目的根目录运行以下命令。将路径换成本机的仓库路径。

```sh
node /path/to/cel-ui/packages/cli/dist/index.js init
node /path/to/cel-ui/packages/cli/dist/index.js list
node /path/to/cel-ui/packages/cli/dist/index.js add button select
```

如果已经安装本地 CLI 包，可直接使用 `pnpm exec cel-ui add button select`。

默认目录为 `src/components/cel`。可以省略初始化，也可用 `init --dir src/ui` 将目录写入 `cel-ui.json`。从目标项目的 `src/main.ts` 导入本地入口即可。项目需支持 TypeScript、DOM 和 Bundler 模块解析。

```ts
import "./components/cel/button"
import "./components/cel/select"
```

```html
<cel-button>保存</cel-button>
<cel-select aria-label="口味">
  <cel-option value="peach">蜜桃</cel-option>
  <cel-option value="matcha">抹茶</cel-option>
</cel-select>
```

## 选项

- `--dir` 指定项目内的相对目录，保留源码的内部相对路径。
- `--dry-run` 只显示计划写入的文件。
- `--overwrite` 替换有差异的文件，包括共享依赖。建议先配合 `--dry-run` 预览。默认跳过相同文件，发现差异时整批停止。
- `--registry` 指定包含 index.json 的本地目录或 HTTP(S) 基础地址。命令行参数优先于配置文件。

## 静态 Registry

在仓库根目录执行 `pnpm build:registry`，生成的 `packages/cli/registry/` 可直接静态托管。生成器分析 TypeScript 导入关系，按需收集组件和共享模块。CLI 按索引中的 SHA-256 校验各项内容，只应使用可信的 Registry。当前采用 cel-ui 自有格式。
