import solid from "@solidjs/vite-plugin";
import {defineConfig} from "vite";

// Builds the compiled fallback, for bundlers that do not use the "solid" export condition.
export default defineConfig({
  plugins: [solid()],
  build: {
    emptyOutDir: true,
    minify: false,
    lib: {entry: "src/index.ts", formats: ["es"], fileName: "index"},
    rolldownOptions: {external: ["solid-js", "@solidjs/web", "@floating-ui/dom"]},
  },
});
