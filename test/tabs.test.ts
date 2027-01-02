import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString as vueRenderToString } from "@vue/server-renderer";
import { codeGroup, tabs } from "@markup-carve/carve/extensions";
import { Carve as ReactCarve, type CarveOptions } from "../src/react/index.js";
import { Carve as VueCarve } from "../src/vue/index.js";

const TABS = `= Title

:::: tabs
::: tab "One"
First
:::
{#mine}
::: tab "Two"
Second
:::
::::`;
const CODE = ":::: code-group\n``` js [a]\nx\n```\n``` js [b]\ny\n```\n::::";

const both = {
  React: async (source: string, options?: CarveOptions) =>
    renderToString(
      createElement("main", null, createElement(ReactCarve, { source, options }), createElement(ReactCarve, { source, options })),
    ),
  Vue: async (source: string, options?: CarveOptions) =>
    vueRenderToString(createSSRApp({ render: () => h("main", [h(VueCarve, { source, options }), h(VueCarve, { source, options })]) })),
};
const page = (html: string) => new DOMParser().parseFromString(html, "text/html");

afterEach(cleanup);

describe.each(Object.entries(both))("two %s components with tabs", (_name, twice) => {
  it.each([
    ["tabs", TABS, tabs()],
    ["a code group", CODE, codeGroup()],
  ])("switch %s on their own", async (_label, source, options) => {
    const document = page(await twice(source, options));
    const inputs = [...document.querySelectorAll("input")];
    document.querySelectorAll("label")[3]!.click();
    expect(inputs.map((input) => input.checked)).toEqual([true, false, false, true]);
    expect(new Set(inputs.map((input) => input.id)).size).toBe(4);
  });

  it.each([
    ["tabs", TABS, tabs({ mode: "aria" })],
    ["a code group", CODE, codeGroup({ mode: "aria" })],
  ])("connect the buttons and panels of %s", async (_label, source, options) => {
    const document = page(await twice(source, options));
    for (const wrapper of document.querySelectorAll('[role="tablist"]')) {
      const panels = [...wrapper.querySelectorAll('[role="tabpanel"]')];
      const buttons = [...wrapper.querySelectorAll("button")];
      expect(buttons.map((button) => button.getAttribute("aria-controls"))).toEqual(panels.map((panel) => panel.id));
      expect(panels.map((panel) => panel.getAttribute("aria-labelledby"))).toEqual(buttons.map((button) => button.id));
    }
    expect(new Set([...document.querySelectorAll("button")].map((button) => button.id)).size).toBe(4);
  });

  it("keep authored ids and an explicit prefix", async () => {
    expect(await twice(`{#top}\n${TABS}`, tabs())).toMatch(/id="top"[^]*id="mine"/);
    expect(await twice(TABS, { ...tabs(), idPrefix: "x-" })).toContain('id="x-tabs-1-0"');
  });
});

it("React keeps the ids when the source changes", () => {
  const options = tabs();
  const { container, rerender } = render(createElement(ReactCarve, { source: TABS, options }));
  const id = container.querySelector("input")!.id;
  rerender(createElement(ReactCarve, { source: `Text\n\n${TABS}`, options }));
  expect(container.querySelector("input")!.id).toBe(id);
});
