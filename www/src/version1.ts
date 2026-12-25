import {pages} from "./pages.ts";

// Version 1's documentation is in the folder `v1`, built once from the branch `v1`.

const names: Record<string, string> = {
  layout: "grid stack",
  forms:
    "overview form-controls form-text select checks-radios range input-group floating-labels layout validation",
  components:
    "accordion alerts badge breadcrumb buttons button-group cards carousel close-button dropdowns figures images list-group modal navs navbar offcanvas popovers pagination placeholder progress spinners table tooltips toasts tabs",
};
const version1Pages = [
  ...["overview", "button", "dropdown", "modal", "navs and tabs", "overlays"].map(
    (name) => `core/${name}`,
  ),
  ...Object.entries(names).flatMap(([folder, list]) =>
    list.split(" ").map((name) => `${folder}/${name}`),
  ),
];

const renamed: Record<string, string> = {
  "forms/form-control": "forms/form-controls",
  "components/overlays": "components/tooltips",
};

/** The page of version 1 about the same thing, or else its first page. */
export function version1Page(path: string) {
  if (path.startsWith("getting-started/")) return "v1/getting-started";
  const page = renamed[path] ?? path;
  return version1Pages.includes(page) ? `v1/${page}` : "v1/";
}

/** Where addresses from before version 2 lead now, for those that have no page any more. */
export const moved: Record<string, string> = {
  "getting-started": "getting-started/introduction",
  ...Object.fromEntries(
    version1Pages
      .filter((page) => !pages.some(({path}) => path === page))
      .map((page) => [page, `v1/${page}`]),
  ),
};

/**
 * Where to send someone from an address that has no file. GitHub Pages has one 404 page for both
 * versions, and does not find `modal.html` for `modal/`, which is how version 1 wrote its links.
 */
export function forward(path: string) {
  path = decodeURIComponent(path);
  const page = path.replace(/\/+$/, "");
  if (moved[page]) return moved[page];
  return page !== path && page.startsWith("v1/") ? page : undefined;
}
