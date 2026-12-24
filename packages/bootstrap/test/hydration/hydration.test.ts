import {createServer as createHttpServer, type Server} from "node:http";
import type {AddressInfo} from "node:net";
import {fileURLToPath} from "node:url";
import solid from "@solidjs/vite-plugin";
import * as playwright from "playwright";
import {createServer, type ViteDevServer} from "vite";
import {afterAll, beforeAll, expect, test} from "vitest";

// A real page: rendered by a server, then hydrated in a browser.
const names = (process.env.BROWSERS ?? "chromium,firefox,webkit").split(",") as (
  "chromium" | "firefox" | "webkit"
)[];
const app = "/test/hydration/app";
let vite: ViteDevServer;
let http: Server;
let url: string;

beforeAll(async () => {
  http = createHttpServer((request, response) => {
    vite.middlewares(request, response, () => {
      if (request.url !== "/") {
        response.writeHead(204).end();
        return;
      }
      void page().then(
        (html) => response.setHeader("content-type", "text/html").end(html),
        (error: Error) => response.writeHead(500).end(error.stack),
      );
    });
  });
  vite = await createServer({
    configFile: false,
    root: fileURLToPath(new URL("../..", import.meta.url)),
    appType: "custom",
    logLevel: "error",
    cacheDir: "node_modules/.vite-hydration",
    plugins: [solid({ssr: true})],
    server: {middlewareMode: true, hmr: false, ws: false},
    optimizeDeps: {entries: [`.${app}/client.tsx`]},
  });
  await new Promise<void>((resolve) => http.listen(0, "127.0.0.1", resolve));
  url = `http://127.0.0.1:${(http.address() as AddressInfo).port}/`;
});

afterAll(async () => {
  await new Promise((resolve) => http.close(resolve));
  await vite.close();
});

async function page() {
  const server = (await vite.ssrLoadModule(`${app}/server.tsx`)) as {
    head: () => string;
    body: () => string;
  };
  return `<!doctype html><html><head>${server.head()}</head><body><div id="app">${server.body()}</div><script type="module" src="${app}/client.tsx"></script></body></html>`;
}

test.each(names)("%s", async (name) => {
  const browser = await playwright[name].launch();
  try {
    const tab = await browser.newPage();
    const problems: string[] = [];
    tab.on("console", (message) => {
      // The page has no dev socket, which Vite's own client complains about.
      const fromVite = /websocket|\[vite\]|to Vite server/i.test(message.text());
      if (["warning", "error"].includes(message.type()) && !fromVite) problems.push(message.text());
    });
    tab.on("pageerror", (error) => {
      if (!/websocket/i.test(String(error))) problems.push(String(error));
    });
    await tab.goto(url);
    tab.setDefaultTimeout(8_000);
    await tab.waitForFunction("window.hydrated").catch(() => {
      throw new Error(`Did not hydrate: ${problems.join("\n")}`);
    });
    expect(await tab.evaluate("window.replaced")).toEqual([]);

    await tab.waitForSelector(".initial.show");
    await tab.click("#open");
    await tab.waitForSelector(".modal.show >> text=body");
    await tab.click(".modal .btn-close");
    await tab.waitForSelector(".modal >> text=body", {state: "detached"});

    await tab.click("role=tab[name=B] >> nth=0");
    await tab.waitForSelector("text=pane b");
    await tab.click("#lazy >> text=B");
    await tab.waitForSelector("text=lazy b");

    // Everything below works by label, so it also checks that generated ids survive hydration.
    await tab.click("label:text('Check me')");
    expect(await tab.isChecked("label:text('Check me') >> xpath=../input")).toBe(true);
    await tab.click("text=Switch");
    expect(await tab.isChecked(".form-switch input")).toBe(true);
    await tab.click("text=Radio b");
    expect(await tab.isChecked("input[value=b]")).toBe(true);
    expect(await tab.isChecked("input[value=a]")).toBe(false);
    expect(await tab.getByLabel("Floating").inputValue()).toBe("2");
    expect(await tab.getByLabel("Email").inputValue()).toBe("a@example.com");
    await tab.click("#item-2");
    await tab.waitForSelector("#item-2.active");
    await tab.click("#alert .btn-close");
    await tab.waitForSelector("#alert", {state: "detached"});

    await tab.hover("#hover");
    await tab.waitForSelector("#tip.show");
    await tab.click("#click");
    await tab.waitForSelector("#pop.show");
    expect(problems).toEqual([]);
  } finally {
    await browser.close();
  }
});
