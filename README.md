# carve-components

React and Vue 3 components for rendering [Carve](https://markup-carve.github.io/carve/) markup as HTML with safe defaults. Use them in apps that need framework components for Carve documents.

## Install

Install the package with the framework you use:

```bash
npm install @markup-carve/carve-components react react-dom # React
npm install @markup-carve/carve-components vue             # Vue
```

React and React DOM 18 or later, or Vue 3 or later, are optional peer dependencies.

## Usage

```tsx
import { Carve } from "@markup-carve/carve-components/react";

<Carve source="= Hello" />
```

The Vue component is available from `@markup-carve/carve-components/vue`.

## Documentation

- [Carve documentation](https://markup-carve.github.io/carve/)
- [Component usage and security](docs/usage.md)

## License

[MIT](LICENSE)
