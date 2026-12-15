# @cel-ui/core

Native Web Components inspired by the 12 principles of animation. No runtime dependencies.

```sh
npm install @cel-ui/core
```

```ts
import "@cel-ui/core/button"
import "@cel-ui/core/switch"
```

```html
<cel-button>Save</cel-button> <cel-switch name="sound" checked>Sound</cel-switch>
```

Import `@cel-ui/core/checkbox`, `@cel-ui/core/select` (includes `cel-option`), or `@cel-ui/core/card` to register individual elements. Use `@cel-ui/core/register` for the full set. The root entry exports classes without registering them.

Set `motion="subtle"` or `motion="none"` to adjust feedback. System reduced motion preferences take priority. Select requires the Popover API.

[Examples and source](https://github.com/Halory-Ito/cel-ui) · MIT
