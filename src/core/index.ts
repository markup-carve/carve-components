import {
  DEFAULT_DENIED_SCHEMES,
  render,
  renderWithDiagnostics,
  VERSION,
  type RenderOptions,
  type RenderResult,
} from "@markup-carve/carve";

/** Version of the engine that renders the components. */
export const CARVE_ENGINE_VERSION: string = VERSION;
export const CARVE_SPEC_VERSION = "0.2";

/** The Carve 0.2 HTML render options accepted by both framework components. */
export type CarveOptions = RenderOptions;
export type CarveReportOptions = RenderOptions;
export type CarveRenderResult = RenderResult;

/** Explicit secure defaults for HTML injected by the React and Vue components. */
export const SAFE_DEFAULTS: CarveOptions = {
  rawHtml: false,
  urlPolicy: { deny: DEFAULT_DENIED_SCHEMES },
};

/** Render a Carve 0.2 source string to HTML for either framework. */
export function renderCarveHtml(source: string, options?: CarveOptions): string {
  return render(source, { ...SAFE_DEFAULTS, ...options });
}

/** Render HTML with the Carve 0.2 parse and render-loss diagnostics. */
export function renderCarveHtmlWithReport(
  source: string,
  options?: CarveReportOptions,
): CarveRenderResult {
  return renderWithDiagnostics(source, { ...SAFE_DEFAULTS, ...options });
}

export { render, renderWithDiagnostics };
