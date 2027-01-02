import type { CarveOptions } from "./index.js";

type Renderers = NonNullable<CarveOptions["renderers"]>;
type Renderer = Renderers[string];
type Output = ReturnType<NonNullable<Renderer["render"]>>;

/** The standard renderers that write form controls, which the browser connects by id and name across the page. */
const CONTROL_RENDERERS = ["carve.tabs", "carve.codeGroup"];
const REFERENCES = new Set(["id", "name", "for", "aria-controls", "aria-labelledby"]);

function separated(output: Output, prefix: string): Output {
  if (output.type !== "element") return output;
  const generated = new Set<string>();
  for (const child of output.children ?? []) {
    if (child.type !== "element" || (child.name !== "input" && child.name !== "button")) continue;
    for (const [name, value] of child.attributes ?? []) {
      if ((name !== "id" && name !== "name") || typeof value !== "string") continue;
      // A panel takes its id from its control, unless the author gave it one, which links may point to.
      generated.add(value).add(`${value}-panel`).add(value.replace(/-tab-(\d+)$/, "-panel-$1"));
    }
  }
  return {
    ...output,
    children: (output.children ?? []).map((child) =>
      child.type !== "element"
        ? child
        : {
            ...child,
            attributes: (child.attributes ?? []).map(([name, value]) =>
              REFERENCES.has(name) && typeof value === "string" && generated.has(value)
                ? ([name, prefix + value] as const)
                : ([name, value] as const),
            ),
          },
    ),
  };
}

/**
 * Keeps the tabs of one component apart from those of the others on the page. Headings and other anchors keep their
 * ids, so links to them stay valid. An `idPrefix` of the caller already separates everything.
 */
export function separateControls(options: CarveOptions | undefined, instance: string): CarveOptions | undefined {
  const renderers = options?.renderers;
  if (!renderers || options.idPrefix !== undefined) return options;
  const names = CONTROL_RENDERERS.filter((name) => renderers[name]?.render);
  if (!names.length) return options;
  const prefix = `carve-${instance.replace(/[^A-Za-z0-9_-]/g, "")}-`;
  const own = names.map((name): [string, Renderer] => {
    const renderer = renderers[name]!;
    return [name, { ...renderer, render: (node, host) => separated(renderer.render!(node, host), prefix) }];
  });
  return { ...options, renderers: { ...renderers, ...Object.fromEntries(own) } };
}
