import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    "core/index": "src/core/index.ts",
    "react/index": "src/react/index.ts",
    "vue/index": "src/vue/index.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  // The CJS build bundles the ESM-only engine.
  noExternal: ["@markup-carve/carve"],
  external: ["react", "react-dom", "react/jsx-runtime", "vue"],
  // Extension factories only work with the engine instance they were loaded with.
  esbuildOptions(options, { format }) {
    if (format === "esm") {
      options.external = [...(options.external ?? []), "@markup-carve/carve"];
    }
  },
  outExtension({ format }) {
    return { js: format === "cjs" ? ".cjs" : ".js" };
  },
});
