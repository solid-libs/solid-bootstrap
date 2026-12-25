import {fileURLToPath} from "node:url";
import mdx from "@mdx-js/rollup";
import rehypeShiki from "@shikijs/rehype";
import solid from "@solidjs/vite-plugin";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import {defineConfig} from "vite";
import {api} from "./build/api.ts";
import {exampleReload, remarkExamples} from "./build/examples.ts";
import {pageFiles} from "./build/html.ts";

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// In development the library's source is used directly, so there is nothing to rebuild. The
// production build uses the built package, which checks its `exports`.
export default defineConfig(({command, isPreview}) => ({
  base: command === "build" || isPreview ? "/solid-bootstrap/" : "/",
  plugins: [
    {
      enforce: "pre",
      ...mdx({
        jsxImportSource: "#mdx",
        elementAttributeNameCase: "html",
        stylePropertyNameCase: "css",
        remarkPlugins: [remarkGfm, remarkExamples],
        rehypePlugins: [
          rehypeSlug,
          [
            rehypeShiki,
            // Only the languages in use: loading them all takes longer than the rest of the build.
            {
              langs: ["tsx", "sh", "html", "scss"],
              themes: {light: "github-light", dark: "github-dark"},
              defaultColor: "light-dark()",
            },
          ],
        ],
      }),
    },
    solid(),
    api(),
    exampleReload(),
    pageFiles(),
  ],
  resolve: {
    alias: [
      {find: /^#mdx\/jsx(-dev)?-runtime$/, replacement: local("src/site/mdx-runtime.tsx")},
      ...(command === "serve"
        ? [{find: "solid-bootstrap", replacement: local("../packages/bootstrap/src")}]
        : []),
    ],
  },
}));
