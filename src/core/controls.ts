import type { CarveOptions } from "./index.js";

/** The standard renderers that write form controls, which the browser connects by id and name across the page. */
const CONTROL_RENDERERS = ["carve.tabs", "carve.codeGroup"];

/** Two ids of a framework never give the same text. */
const encoded = (id: string): string =>
  id.replace(/[^A-Za-z0-9-]/g, (char) => `_${char.charCodeAt(0).toString(16)}_`);

/**
 * Keeps the tabs of one component apart from those of the others on the page. Headings and other anchors keep their
 * ids, so links to them stay valid. An `idPrefix` of the caller already separates everything.
 */
export function separateControls(options: CarveOptions | undefined, instance: string): CarveOptions | undefined {
  const renderers = options?.renderers;
  if (!renderers || options.idPrefix !== undefined) return options;
  const own: { -readonly [name in keyof typeof renderers]: (typeof renderers)[name] } = {};
  for (const name of CONTROL_RENDERERS) {
    const renderer = renderers[name];
    const render = renderer?.render;
    if (!renderer || !render) continue;
    own[name] = {
      ...renderer,
      // The engine still counts the groups and keeps clear of the ids in the document.
      render: (node, host) =>
        render(
          node,
          Object.defineProperties({}, {
            ...Object.getOwnPropertyDescriptors(host),
            nextId: {
              enumerable: true,
              value: (prefix: string, suffixes?: readonly string[]) =>
                host.nextId(`carve-${encoded(instance)}-${prefix}`, suffixes),
            },
          }) as typeof host,
        ),
    };
  }
  return Object.keys(own).length ? { ...options, renderers: { ...renderers, ...own } } : options;
}
