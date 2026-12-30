# Changelog

Notable changes to `carve-components`.

Rendering is done by the Carve engine (`@markup-carve/carve`), so an engine
change can alter output with no plugin diff. Engine bumps therefore get an
entry of their own.

## [Unreleased]

## 0.2.2 - 2026-12-31

### Breaking

- Node.js 20.19 or later is required, as in the Carve 0.2.4 engine. Update
  Node.js first (#65).
- The engine dependency is exactly `@markup-carve/carve` 0.2.4. If your project
  also lists the engine, set it to `0.2.4`. With another version, two copies are
  installed and extensions such as `details` come out as plain divs (#65).
- The React types reject `children` and `dangerouslySetInnerHTML` on `<Carve>`
  when the wrapper is an HTML element. Neither ever reached the page, so remove
  the prop. Custom wrapper components keep their own prop types (#63).
- The ES module build imports the installed `@markup-carve/carve` instead of
  bundling a copy. Bundlers and Node.js need no change. A page that loads the
  files without a bundler has to map `@markup-carve/carve` in an import map (#61).

### Fixes

- Extensions such as `details` and `tabs` render in the React and Vue components
  of the ES module build. They came out as plain divs (#61).
- `CARVE_ENGINE_VERSION` in the ES module build reports the engine installed in
  the project (#61).
- In Vue, attributes such as `textContent` no longer replace the rendered
  document (#62).
- In React, children of an HTML wrapper are ignored. They made rendering throw
  (#62).
- Engine: a quote in `"Note:"` closes correctly, a tab panel carries the id and
  classes of its tab, and `parse5` 8.1.1 fixes GHSA-wp8c-jm64-5g84. Re-check
  pinned HTML (#65; [carve-js 0.2.4](https://github.com/markup-carve/carve-js/releases/tag/0.2.4)).

### Improvements

- Engine: the `tableChart` extension draws charts from pipe tables (#65).

### Tooling

- `npm run check:packed-types` removes its temporary project (#60).
- CI runs the tests of the Git pin script, and the engine version test follows
  the installed engine (#65).

## 0.2.1 - 2026-12-12

### Fixes

- Fresh installs with the published Carve 0.2.1 engine now build and type-check:
  component declarations use its public `RenderResult` type instead of the
  removed `RenderOutput` type (#59; [carve-js 0.2.1](https://github.com/markup-carve/carve-js/releases/tag/0.2.1)).

### Improvements

- The bundled engine and lockfile now use the published Carve 0.2.1 release,
  so `CARVE_ENGINE_VERSION` reports the engine used by the build
  (#59; [carve-js 0.2.1](https://github.com/markup-carve/carve-js/releases/tag/0.2.1)).
- The README points to the online documentation and shows the package and CI
  status (#56, #57, #58).

## 0.2.0 - 2026-12-04

### Breaking

- The React and Vue components render through the Carve 0.2 engine. The
  bundled `@markup-carve/carve` is 0.2, and `CARVE_ENGINE_VERSION` reports it
  (#42, #44, #46).
- Component options use the 0.2 `RenderOptions` names, including `rawHtml` and
  `urlPolicy`. The safe defaults disable raw HTML and pin the denied URL
  schemes (#42).
- The checked rendering helper now returns the 0.2 diagnostic result with
  `html`, `diagnostics` and `suppressedDiagnostics` fields. The 0.1 `value`,
  `losses`, `totalLosses` and `truncated` fields and the `maxRenderLosses`
  option are gone (#42).
- The `core` entry no longer re-exports the 0.1 engine calls `carveToHtml` and
  `carveToHtmlWithReport`; it re-exports the 0.2 `render` and
  `renderWithDiagnostics` instead (#42).

### Improvements

- Pages render the late Carve 0.2 syntax: leaf extension lines (`::youtube[ID]`), glued div names (`:::note`) and snippets (#51).

### Tooling

- The engine drift check verifies Git pins and measures their distance from carve-js main (#50).

## 0.1.4 - 2026-11-12

### Changed

- Bundles `@markup-carve/carve` 0.1.16 (floor `^0.1.16`), so rendered output
  follows the carve-js 0.1.14 to 0.1.16 fixes; `CARVE_ENGINE_VERSION` reports
  it (#38, #39).
- Progress `[/]` and blocked `[!]` task items render as task states (#38).
- Braced cell alignment (`|={>}`) is honored; the old glued `|=>` still
  renders (#39).
- An erased `%%` comment line no longer splits the paragraph around it (#39).

## 0.1.3 - 2026-10-23

### Changed

- Bundles `@markup-carve/carve` 0.1.13 (floor `^0.1.13`), so rendered output
  follows that engine's parser fixes; `CARVE_ENGINE_VERSION` reports it (#35).

## 0.1.2 - 2026-10-08

### Added

- `renderCarveHtmlWithReport`, exported from `./core`, `./react` and `./vue`:
  the same HTML as `renderCarveHtml` plus carve-js's render-loss report. It is
  the only way to see that URL sanitization blanked a destination, which the
  HTML records as nothing more than an empty `href`. carve-js 0.1.10 added the
  `destination-denied` loss row this surfaces.
- `CARVE_ENGINE_VERSION` and `CARVE_SPEC_VERSION`. The engine is bundled into
  `dist/`, so a consumer could not previously tell which engine rendered their
  page or name one in a bug report.

### Fixed

- A fallthrough `innerHTML` attribute on the Vue `<Carve>` replaced the
  rendered HTML, so an attribute bag spread onto the component could put
  unsanitized markup in the wrapper. Attributes are now applied before the
  rendered HTML, as the React component already did. Ordinary attributes
  (`class`, `id`, `data-*`) still fall through.

### Changed

- The carve-js engine is now a runtime dependency rather than a development one.
  `dist/` still bundles it, so the installed copy serves only the published
  declarations, which import the engine by name and could not resolve for a
  consumer type-checking with `skipLibCheck: false`. The installed copy can be a
  newer 0.1.x than the one compiled in, which is what `CARVE_ENGINE_VERSION`
  reports (#24)
- Bundles carve-js 0.1.10, where 0.1.1 bundled 0.1.7. A list item now ends on a
  block the author wrote past its content column, so a flush-left line below an
  over-indented heading, table row or thematic break renders as a document-level
  paragraph instead of folding into the item. See the carve-js changelog for
  0.1.8, 0.1.9 and 0.1.10 (#23).

## 0.1.1 - 2026-09-21

### Changed

- Bundles carve-js 0.1.7, where 0.1.0 bundled 0.1.4 (#15). The build compiles
  the engine into `dist/`, so rendered output follows it; see the carve-js
  changelog for 0.1.5, 0.1.6 and 0.1.7.

## 0.1.0 - 2026-08-18

First release.

### Added

- React and Vue 3 components rendering Carve markup to HTML through carve-js.
- Subpath exports `./react`, `./vue` and `./core`, so a React app never loads
  Vue and vice versa. `react`/`react-dom` (>=18) and `vue` (>=3) are optional
  peer dependencies.

### Security

- Requires the Carve engine `@markup-carve/carve` >= 0.1.4 (`^0.1.4`). 0.1.4 is a
  security release: a list-valued URL attribute was only probed on its first
  entry, so `srcset="safe.png 1x, javascript:alert(1) 2x"` passed sanitization
  on the second one. Nothing published from this repo ever carried the older
  engine, so this is a floor rather than a fix for an installed version.
