import {mkdir, readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import type {Plugin, ResolvedConfig} from "vite";
import {pages} from "../src/pages.ts";
import {moved} from "../src/version1.ts";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * GitHub Pages serves files only, so every page gets its own copy of `index.html`, with its title
 * and description. Addresses from version 1 without a page now get a file that sends people on. `404.html` is for addresses that do not exist.
 */
export function pageFiles(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "solid-bootstrap-page-files",
    apply: "build",
    configResolved: (resolved) => void (config = resolved),
    async closeBundle() {
      const out = path.resolve(config.root, config.build.outDir);
      const html = await readFile(path.join(out, "index.html"), "utf8");
      await writeFile(path.join(out, "404.html"), html);
      for (const page of pages) {
        const file = path.join(out, `${page.path}.html`);
        await mkdir(path.dirname(file), {recursive: true});
        await writeFile(
          file,
          html
            .replace(/<title>.*<\/title>/, `<title>${escape(page.title)} – Solid-Bootstrap</title>`)
            .replace(
              /(<meta name="description" content=")[^"]*/,
              (_, start: string) => start + escape(page.description),
            ),
        );
      }
      for (const [from, to] of Object.entries(moved)) {
        const address = config.base + encodeURI(to);
        const file = path.join(out, `${from}.html`);
        await mkdir(path.dirname(file), {recursive: true});
        await writeFile(
          file,
          `<!doctype html><title>Moved</title><meta http-equiv="refresh" content="0; url=${address}"><a href="${address}">This page has moved</a>\n`,
        );
      }
    },
  };
}
