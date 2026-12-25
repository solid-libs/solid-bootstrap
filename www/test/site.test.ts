import {readdirSync, readFileSync} from "node:fs";
import type {AddressInfo} from "node:net";
import {fileURLToPath} from "node:url";
import {chromium, type Browser} from "playwright";
import {createServer, type ViteDevServer} from "vite";
import {afterAll, beforeAll, describe, expect, test} from "vitest";
import {readApi} from "../build/api.ts";
import {pages} from "../src/pages.ts";
import {forward, version1Page} from "../src/version1.ts";

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const files = (folder: string, extension: string) =>
  readdirSync(local(folder), {recursive: true, encoding: "utf8"})
    .filter((file) => file.endsWith(extension))
    .map((file) => file.slice(0, -extension.length).replaceAll("\\", "/"))
    .sort();
const sources = files("../src/pages", ".mdx").map((page) =>
  readFileSync(local(`../src/pages/${page}.mdx`), "utf8"),
);

test("every page file is in the menu", () => {
  expect(files("../src/pages", ".mdx")).toEqual(pages.map((page) => page.path).sort());
});

test("every example is on one page", () => {
  const used = sources.flatMap((text) =>
    [...text.matchAll(/<Example name="(.*?)"/g)].map((match) => match[1]),
  );
  expect(used.sort()).toEqual(files("../src/examples", ".tsx"));
});

const documented = sources.flatMap((text) =>
  [...text.matchAll(/<Api\s+of=\{\[([^]*?)\]\}/g)].flatMap((match) =>
    [...match[1]!.matchAll(/"(.*?)"/g)].map(([, name]) => name!),
  ),
);

test("every exported component is documented", () => {
  const api = readApi();
  expect(documented.filter((name) => !api[name])).toEqual([]);
  // `Modal.Header` is also exported as `ModalHeader`. One of the names is enough.
  const names = new Set(documented.map((name) => name.replaceAll(".", "")));
  const missing = Object.keys(api).filter((name) => !name.includes(".") && !names.has(name));
  // Documented as `Form.Control.Feedback`, `Form.Switch` and `Pagination.Item`.
  expect(missing).toEqual(["Feedback", "Switch", "PageItem"]);
}, 30_000);

test("version 1's pages can be found", () => {
  expect(version1Page("components/modal")).toBe("v1/components/modal");
  expect(version1Page("components/overlays")).toBe("v1/components/tooltips");
  expect(version1Page("utilities/ratio")).toBe("v1/");
  expect(forward("components/popovers")).toBe("v1/components/popovers");
  expect(forward("core/navs%20and%20tabs/")).toBe("v1/core/navs and tabs");
  expect(forward("v1/components/modal/")).toBe("v1/components/modal");
  // Nowhere to go, so it must not send people round in circles.
  expect(forward("v1/nothing")).toBeUndefined();
  expect(forward("nothing/")).toBeUndefined();
});

describe("in a browser", () => {
  let vite: ViteDevServer;
  let browser: Browser;
  let origin: string;

  beforeAll(async () => {
    // The development server, because Solid reports mistakes only there.
    vite = await createServer({
      root: local(".."),
      cacheDir: "node_modules/.vite-test",
      logLevel: "error",
      server: {port: 0, hmr: false, ws: false},
    });
    await vite.listen();
    origin = `http://localhost:${(vite.httpServer!.address() as AddressInfo).port}`;
    browser = await chromium.launch();
    // Compiles the pages once, before the clock of any test runs.
    const page = await browser.newPage();
    await page.goto(origin);
    await page.waitForSelector("h1", {timeout: 60_000});
    await page.close();
  }, 90_000);

  afterAll(async () => {
    await browser?.close();
    await vite?.close();
  });

  test.concurrent.each(pages.map((page) => page.path))(
    "%s",
    async (path) => {
      const page = await browser.newPage({viewport: {width: 1100, height: 800}});
      const problems: string[] = [];
      page.on("console", (message) => {
        // How long things take depends on how busy the machine is.
        const expected =
          /websocket|ws:\/\/|\[vite\]|to Vite server|HOT_SCOPE|WASTED_RECOMPUTE|LONG_HOLD|SILENT_HOLD/i;
        if (["warning", "error"].includes(message.type()) && !expected.test(message.text())) {
          problems.push(message.text());
        }
      });
      page.on("pageerror", (error) => {
        if (!/websocket/i.test(String(error))) problems.push(String(error));
      });
      page.on("dialog", (dialog) => void dialog.accept());
      await page.goto(`${origin}/${path}`);
      await page.waitForSelector("article h1", {timeout: 20_000}).catch(() => {
        throw new Error(`The page did not appear: ${problems.join("\n")}`);
      });

      const found = await page.evaluate(() => ({
        duplicateIds: [...document.querySelectorAll("[id]")]
          .map((element) => element.id)
          .filter((id, index, all) => all.indexOf(id) !== index),
        emptyExamples: [...document.querySelectorAll<HTMLElement>("[data-example]")]
          .filter(
            (example) =>
              !example.querySelector("pre") || !example.querySelector(".example-preview > *"),
          )
          .map((example) => example.dataset.example),
        overflowing: [...document.querySelectorAll<HTMLElement>("[data-example]")]
          .filter((example) => example.scrollWidth > example.clientWidth)
          .map((example) => example.dataset.example),
        // The site's own styles, which must not change how an example looks.
        restyled: [...document.styleSheets]
          .flatMap((sheet) => [...sheet.cssRules])
          .flatMap((rule) => (rule instanceof CSSStyleRule ? [rule.selectorText] : []))
          .filter((selector) => selector.includes(".site-"))
          .filter((selector) =>
            [...document.querySelectorAll(".example-preview *")].some((part) =>
              part.matches(selector),
            ),
          ),
        links: [...document.querySelectorAll<HTMLAnchorElement>("article a[link]")].map((link) =>
          link.pathname.slice(1),
        ),
      }));
      expect(found.duplicateIds).toEqual([]);
      expect(found.emptyExamples).toEqual([]);
      expect(found.overflowing).toEqual([]);
      expect(found.restyled).toEqual([]);
      for (const link of found.links) expect(pages.map((other) => other.path)).toContain(link);

      // Press the first two buttons of every example, to open what it opens, and close it again.
      for (const example of await page.locator("[data-example]").all()) {
        const buttons = example.locator(".example-preview").locator("button:visible:enabled");
        const count = Math.min(await buttons.count(), 2);
        for (let index = 0; index < count; index += 1) {
          const button = buttons.nth(index);
          // The first button can take the second one away, as a close button does.
          if (!(await button.isVisible()) || !(await button.isEnabled())) continue;
          await button.click();
          await page.waitForTimeout(350);
          await page.keyboard.press("Escape");
          const close = page.locator(".modal.show button:visible").last();
          if (await close.isVisible()) await close.click();
          await page.waitForSelector(".modal, .offcanvas-backdrop", {state: "detached"});
        }
      }
      expect(problems).toEqual([]);
      await page.close();
    },
    60_000,
  );

  test("the menu, headings and unknown addresses", async () => {
    const page = await browser.newPage({viewport: {width: 1300, height: 800}});
    await page.goto(`${origin}/components/modal#api`);
    await page.waitForSelector("article h1");
    await page.waitForFunction("scrollY > 500");
    await page.click("#menu >> text=Badges");
    await page.waitForSelector("h1:text('Badges')");
    expect(page.url()).toBe(`${origin}/components/badge`);
    expect(await page.title()).toBe("Badges – Solid-Bootstrap");
    expect(await page.textContent("#menu .active")).toBe("Badges");
    await page.click("text=v2");
    const version1 = page.locator("a:text('Version 1, for Solid 1')");
    expect(await version1.getAttribute("href")).toBe("/v1/components/badge");
    await page.keyboard.press("Escape");
    await page.waitForFunction("scrollY === 0");

    await page.setViewportSize({width: 500, height: 800});
    await page.click("[aria-label='Open the menu']");
    await page.click("#menu.show >> text=Stacks");
    await page.waitForSelector("h1:text('Stacks')");
    await page.waitForSelector("#menu", {state: "hidden"});

    await page.goto(`${origin}/nothing/here`);
    await page.waitForSelector("h1:text('Page not found')");
    await page.close();
  }, 60_000);
});
