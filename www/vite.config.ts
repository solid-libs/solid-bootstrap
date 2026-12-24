import {fileURLToPath} from "node:url";
import solid from "@solidjs/vite-plugin";
import {defineConfig} from "vite";

// In development the library's source is used directly, so there is nothing to rebuild. The
// production build uses the built package, which checks its `exports`.
export default defineConfig(({command}) => ({
  plugins: [solid()],
  resolve: {
    alias: [
      command === "serve" && {
        find: "solid-bootstrap",
        replacement: fileURLToPath(new URL("../packages/bootstrap/src", import.meta.url)),
      },
    ].filter((alias) => !!alias),
  },
}));
