// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "tsup";
import { render, VERSION } from "@markup-carve/carve";
import { details, tabs } from "@markup-carve/carve/extensions";

// Inside node_modules so that Node resolves the engine for the built files.
const outDir = mkdtempSync(join(process.cwd(), "node_modules", ".carve-dist-test-"));

describe("ES module build", () => {
  let core: typeof import("../src/core/index.js");

  beforeAll(async () => {
    await build({ format: ["esm"], dts: false, sourcemap: false, silent: true, outDir });
    core = await import(join(outDir, "core/index.js"));
  }, 60_000);

  afterAll(() => rmSync(outDir, { recursive: true, force: true }));

  it.each([
    ["details", details, '::: details "Hi"\nx\n:::', "<details>"],
    ["tabs", tabs, '::: tabs\n::: tab "A"\nx\n:::\n:::', '<input type="radio"'],
  ])("renders the standard %s extension like the engine", (_name, factory, source, expected) => {
    const result = core.renderCarveHtmlWithReport(source, factory());
    expect(result.diagnostics).toEqual([]);
    expect(result.html).toBe(render(source, factory()));
    expect(result.html).toContain(expected);
  });

  it("reports the version of the engine it renders with", () => {
    expect(core.CARVE_ENGINE_VERSION).toBe(VERSION);
  });
});
