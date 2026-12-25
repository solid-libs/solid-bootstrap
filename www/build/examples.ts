import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import type {Plugin} from "vite";

const folder = fileURLToPath(new URL("../src/examples/", import.meta.url));

interface Node {
  type: string;
  name?: string;
  attributes?: {type: string; name: string; value: string}[];
  children?: Node[];
  [key: string]: unknown;
}

/**
 * Turns `<Example name="modal/Basic" />` in a page into the component from
 * `src/examples/modal/Basic.tsx` together with that file's text, so the two cannot differ.
 */
export function remarkExamples() {
  return (tree: Node) => {
    const imports: Node[] = [];
    for (const node of tree.children ?? []) {
      if (node.type !== "mdxJsxFlowElement" || node.name !== "Example") continue;
      const name = node.attributes?.find((attribute) => attribute.name === "name")?.value;
      if (!name) throw new Error("<Example> needs a name");
      const component = `Example_${name.replace(/\W/g, "_")}`;
      imports.push(importDefault(component, `/src/examples/${name}.tsx`));
      node.children = [
        {
          type: "mdxJsxFlowElement",
          name: "div",
          attributes: [{type: "mdxJsxAttribute", name: "class", value: "example-preview"}],
          children: [{type: "mdxJsxFlowElement", name: component, attributes: [], children: []}],
        },
        {type: "code", lang: "tsx", value: readFileSync(`${folder}${name}.tsx`, "utf8").trim()},
      ];
    }
    tree.children = [...imports, ...(tree.children ?? [])];
  };
}

function importDefault(name: string, from: string): Node {
  const declaration = {
    type: "ImportDeclaration",
    specifiers: [{type: "ImportDefaultSpecifier", local: {type: "Identifier", name}}],
    source: {type: "Literal", value: from, raw: JSON.stringify(from)},
    attributes: [],
  };
  return {
    type: "mdxjsEsm",
    value: "",
    data: {estree: {type: "Program", sourceType: "module", body: [declaration]}},
  };
}

/** In development, also reloads the pages that show an example's text when it changes. */
export function exampleReload(): Plugin {
  return {
    name: "solid-bootstrap-example-reload",
    apply: "serve",
    hotUpdate({file, modules}) {
      if (!file.startsWith(folder.replaceAll("\\", "/"))) return;
      return [...modules, ...modules.flatMap((module) => [...module.importers])];
    },
  };
}
