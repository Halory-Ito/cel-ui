# cel-ui

Native Web Components inspired by the 12 principles of animation. No runtime dependencies.

```sh
npm install cel-ui
```

```ts
import "cel-ui/button"
import "cel-ui/switch"
```

```html
<cel-button>Save</cel-button> <cel-switch name="sound" checked>Sound</cel-switch>
```

Import `cel-ui/checkbox`, `cel-ui/select` (includes `cel-option`), or `cel-ui/card` to register individual elements. Use `cel-ui/register` for the full set. The root entry exports classes without registering them.

Set `motion="subtle"` or `motion="none"` to adjust feedback. System reduced motion preferences take priority. Select requires the Popover API.

[Examples and source](https://github.com/Halory-Ito/cel-ui) · MIT
