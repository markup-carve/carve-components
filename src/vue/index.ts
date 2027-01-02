import {
  computed,
  defineComponent,
  getCurrentInstance,
  h,
  useAttrs,
  type ComputedRef,
  type MaybeRefOrGetter,
  type PropType,
} from "vue";
import * as Vue from "vue";
import { toValue } from "vue";
import {
  renderCarveHtml,
  renderCarveHtmlWithReport,
  type CarveOptions,
  type CarveReportOptions,
  type CarveRenderResult,
  CARVE_ENGINE_VERSION,
  CARVE_SPEC_VERSION,
} from "../core/index.js";
import { separateControls } from "../core/controls.js";

export type { CarveOptions, CarveReportOptions, CarveRenderResult };
export {
  renderCarveHtml,
  renderCarveHtmlWithReport,
  CARVE_ENGINE_VERSION,
  CARVE_SPEC_VERSION,
};

let lastInstance = 0;
/** Vue 3.5 has an id that is the same on the server and in the browser. Older versions lack the export, which a bundler must not see. */
function instanceId(): string {
  const useId = Reflect.get(Vue, "useId") as (() => string) | undefined;
  return (getCurrentInstance() && useId?.()) || `n${++lastInstance}`;
}

/**
 * Vue composable: reactive Carve -> HTML rendering.
 *
 * Accepts plain values, refs, or getters for both `source` and `options`
 * (via `toValue`), returning a `ComputedRef<string>` of the sanitized HTML.
 * Isomorphic - runs in Node (SSR) and the browser. The ids of tab controls are
 * unique to the calling component.
 */
export function useCarveHtml(
  source: MaybeRefOrGetter<string>,
  options?: MaybeRefOrGetter<CarveOptions | undefined>,
): ComputedRef<string> {
  const instance = instanceId();
  return computed(() =>
    renderCarveHtml(toValue(source), separateControls(toValue(options), instance)),
  );
}

// The leading dot is Vue's spelling of the `.prop` modifier.
const CONTENT_ATTRS = /^\.?(?:innerHTML|outerHTML|innerText|outerText|textContent)$/;

/**
 * `<Carve :source="..." :options="..." :as="..." />` - renders Carve markup as
 * sanitized HTML inside a wrapper element (default `<div>`) via `v-html`. The
 * HTML comes from carve-js (URL sanitization on, raw HTML escaped by default),
 * so it is safe to inject. Extra attributes fall through to the wrapper, except
 * those that would replace its content (such as `innerHTML` or `textContent`).
 */
export const Carve = defineComponent({
  name: "Carve",
  // Attributes are applied by hand, without the ones that set content, so they
  // cannot replace the rendered HTML. Under the default fallthrough an attribute
  // bag spread onto the component (`v-bind="attrs"`) won that collision and
  // put unsanitized markup in the wrapper, which the React side never allowed.
  inheritAttrs: false,
  props: {
    source: {
      type: String,
      required: true,
    },
    options: {
      type: Object as PropType<CarveOptions>,
      default: undefined,
    },
    as: {
      type: String,
      default: "div",
    },
  },
  setup(props) {
    const attrs = useAttrs();
    const instance = instanceId();
    const html = computed(() => renderCarveHtml(props.source, separateControls(props.options, instance)));
    return () => {
      const wrapperAttrs = Object.fromEntries(
        Object.entries(attrs).filter(([name]) => !CONTENT_ATTRS.test(name)),
      );
      return h(props.as, { ...wrapperAttrs, innerHTML: html.value });
    };
  },
});
