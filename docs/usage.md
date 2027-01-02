# Component usage

`@markup-carve/carve-components` has separate React, Vue, and core exports. Import only the framework you use. Each component renders Carve 0.2 source with the `@markup-carve/carve` engine.

## React

```tsx
import { Carve } from "@markup-carve/carve-components/react";

function Document({ src }: { src: string }) {
  return <Carve source={src} as="article" className="prose" />;
}
```

`Carve` requires `source`. It accepts `options` (`RenderOptions`), `as` (default `div`), wrapper props such as `className`, `id`, and `style`, and a forwarded `ref`. An HTML wrapper ignores `children`, and every wrapper ignores `dangerouslySetInnerHTML`, because the rendered HTML is the content. The types of an HTML wrapper reject both. `useCarveHtml` returns a memoized HTML string. The component inserts the rendered HTML with `dangerouslySetInnerHTML`.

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

`Carve` requires `source` and accepts `options` and `as` (default `div`). Other attributes fall through to the wrapper, except `innerHTML`, `outerHTML`, `innerText`, `outerText`, and `textContent`, which would replace the rendered content. It inserts the rendered HTML as `innerHTML`, equivalent to Vue's `v-html`. `useCarveHtml` accepts a value, ref, or getter and returns a computed HTML string.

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

The `RenderResult` result includes parse messages, render losses, and a count of suppressed diagnostics. `strictLosses: true` makes `renderCarveHtml` throw on lost content. The diagnostic call instead returns empty `html` and error diagnostics. A denied link has an empty `href` in the HTML, so use diagnostics when the application must report the loss.

| Input | Default component output |
| --- | --- |
| `[x](javascript:alert(1))` | `<a href="">x</a>` |
| Inline raw HTML, such as `` `<script>...</script>`{=html} `` | Escaped text |
| A raw HTML block containing `<script>` | Escaped text |
| A bare `<script>...</script>` line | Escaped text |

## Extensions

Pass the options that a factory from `@markup-carve/carve/extensions` returns:

```tsx
import { details } from "@markup-carve/carve/extensions";
import { Carve } from "@markup-carve/carve-components/react";

const options = details();

<Carve source={src} options={options} />;
```

A component gives the controls of `tabs()` and `codeGroup()` ids and group names of its own, so several components on one page do not change each other's tabs. Headings, footnotes and other anchors keep their ids. Set `idPrefix` to a different value for each component when those can meet too; it then also names the controls. `renderCarveHtml` adds no ids of its own, so a page that calls it several times needs `idPrefix`. Several React or Vue apps on one page need their own `identifierPrefix` (React) or `app.config.idPrefix` (Vue), because each app counts its ids from the start. With Vue older than 3.5, the ids of the server and the browser can differ.

Extensions work only when the factories and the components load the same installed copy of `@markup-carve/carve`. This package depends on one exact engine version. If your project depends on the engine directly, use that same version, so your package manager installs one copy. Run `npm ls @markup-carve/carve` to check.

## Engine

The components need Node.js 20.19 or later, as the engine does. The ES module build imports the installed `@markup-carve/carve` dependency. The engine is ESM-only, so the CommonJS build bundles a copy instead. Some factories from `@markup-carve/carve/extensions`, such as `details` and `tabs`, do not work with that copy. Use the ES module build for extensions.

Read `CARVE_ENGINE_VERSION` and `CARVE_SPEC_VERSION` from any entry point to identify the engine and specification line:

```ts
import { CARVE_ENGINE_VERSION, CARVE_SPEC_VERSION } from "@markup-carve/carve-components/react";
```
