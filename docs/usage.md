# Component usage

`@markup-carve/carve-components` has separate React, Vue, and core exports. Import only the framework you use. Each component renders Carve 0.2 source with the bundled `@markup-carve/carve` engine.

## React

```tsx
import { Carve } from "@markup-carve/carve-components/react";

function Document({ src }: { src: string }) {
  return <Carve source={src} as="article" className="prose" />;
}
```

`Carve` requires `source`. It accepts `options` (`RenderOptions`), `as` (default `div`), wrapper props such as `className`, `id`, and `style`, and a forwarded `ref`. `useCarveHtml` returns a memoized HTML string. The component inserts the rendered HTML with `dangerouslySetInnerHTML`.

## Vue

```vue
<script setup lang="ts">
import { ref } from "vue";
import { Carve } from "@markup-carve/carve-components/vue";

const src = ref("= Hello");
</script>

<template>
  <Carve :source="src" as="article" />
</template>
```

`Carve` requires `source` and accepts `options` and `as` (default `div`). Other attributes fall through to the wrapper. It inserts the rendered HTML as `innerHTML`, equivalent to Vue's `v-html`. `useCarveHtml` accepts a value, ref, or getter and returns a computed HTML string.

## Server rendering

Both components work in server rendering. The engine is isomorphic, and neither component accesses `window` or `document` at module scope. Use `react-dom/server`'s `renderToString` or `@vue/server-renderer`.

## Security and diagnostics

The engine escapes ordinary text and checks link and image URLs. The components inject its HTML without another escaping pass. These defaults apply unless you override them:

- `urlPolicy` denies dangerous schemes, including `javascript:`, `vbscript:`, `data:`, and `file:`. The component pins the engine's `DEFAULT_DENIED_SCHEMES`. Denied destinations become empty `href` or `src` values. You can supply another `{ deny: [...] }` or `{ allow: [...] }` policy.
- `rawHtml: false` escapes explicit raw HTML forms as text. `rawHtml: true` passes them through unchanged, so use it only for trusted input, for example with React's `options={{ rawHtml: true }}` prop. An inline form is `` `<b>x</b>`{=html} ``; a raw block opens with three backticks followed by `=html`. Bare HTML in ordinary Carve text is escaped either way.

To inspect denied destinations and other render losses, use the core export:

```ts
import { renderCarveHtmlWithReport } from "@markup-carve/carve-components/core";

const source = "[x](javascript:alert(1))";
const result = renderCarveHtmlWithReport(source);
for (const entry of result.diagnostics) {
  if (entry.channel === "render-loss") console.warn(entry.code, entry.message, entry.range);
}
```

The `RenderOutput` result includes parse messages, render losses, and a count of suppressed diagnostics. `strictLosses: true` makes `renderCarveHtml` throw on lost content. The diagnostic call instead returns empty `html` and error diagnostics. A denied link has an empty `href` in the HTML, so use diagnostics when the application must report the loss.

| Input | Default component output |
| --- | --- |
| `[x](javascript:alert(1))` | `<a href="">x</a>` |
| Inline raw HTML, such as `` `<script>...</script>`{=html} `` | Escaped text |
| A raw HTML block containing `<script>` | Escaped text |
| A bare `<script>...</script>` line | Escaped text |

## Bundled engine

`@markup-carve/carve` is a dependency for its `RenderOptions` and `RenderOutput` types. `tsup` bundles the engine into this package, so the component JavaScript does not load it at runtime. The installed engine package supplies the types used by the declarations.

Read `CARVE_ENGINE_VERSION` and `CARVE_SPEC_VERSION` from any entry point to identify the bundled engine and specification line:

```ts
import { CARVE_ENGINE_VERSION, CARVE_SPEC_VERSION } from "@markup-carve/carve-components/react";
```
