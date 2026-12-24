import solid from "@solidjs/vite-plugin";
import {playwright} from "@vitest/browser-playwright";
import {defineConfig} from "vitest/config";

// `BROWSERS=chromium npm test` runs one browser.
export const browsers = (process.env.BROWSERS ?? "chromium,firefox,webkit").split(",") as (
  "chromium" | "firefox" | "webkit"
)[];

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [solid()],
        test: {
          name: "browser",
          include: ["test/*.test.tsx"],
          setupFiles: ["test/setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(),
            viewport: {width: 1000, height: 700},
            instances: browsers.map((browser) => ({browser})),
          },
        },
      },
      {
        plugins: [solid({ssr: true})],
        test: {name: "ssr", environment: "node", include: ["test/ssr/*.test.tsx"]},
      },
      {
        test: {
          name: "hydration",
          environment: "node",
          include: ["test/hydration/*.test.ts"],
          testTimeout: 30_000,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});
