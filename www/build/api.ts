import path from "node:path";
import {fileURLToPath} from "node:url";
import ts from "typescript";
import type {Plugin} from "vite";

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface ComponentDoc {
  /** What `as` renders when it is not given, for components that have `as`. */
  element?: string;
  props: PropDoc[];
}

const source = fileURLToPath(new URL("../../packages/bootstrap/src/", import.meta.url));
const inLibrary = (node: ts.Node) =>
  path.resolve(node.getSourceFile().fileName).startsWith(path.resolve(source));
const isComponentName = (name: string) => /^[A-Z]/.test(name);

/**
 * Reads the library's own props of every exported component, by the name used in JSX, such as
 * `Modal.Header`. Props of the rendered HTML element are left out.
 */
export function readApi(): Record<string, ComponentDoc> {
  const configFile = path.join(source, "../tsconfig.json");
  const config = ts.parseJsonConfigFileContent(
    ts.readConfigFile(configFile, ts.sys.readFile).config,
    ts.sys,
    path.dirname(configFile),
  );
  const entry = path.join(source, "index.ts");
  const program = ts.createProgram([entry], config.options);
  const checker = program.getTypeChecker();
  const api: Record<string, ComponentDoc> = {};

  const module = checker.getSymbolAtLocation(program.getSourceFile(entry)!)!;
  for (const symbol of checker.getExportsOfModule(module)) {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    if (!isComponentName(symbol.name) || !(target.flags & ts.SymbolFlags.Value)) continue;
    add(symbol.name, checker.getTypeOfSymbol(target));
  }
  return api;

  function add(name: string, type: ts.Type) {
    for (const part of type.getProperties()) {
      if (isComponentName(part.name)) add(`${name}.${part.name}`, checker.getTypeOfSymbol(part));
    }
    const signature = type.getCallSignatures().at(-1);
    const parameter = signature?.parameters[0];
    if (!signature || !parameter) return;
    const asDefault = signature.typeParameters?.[0]?.getDefault();
    const props = checker
      .getTypeOfSymbol(parameter)
      .getApparentProperties()
      .flatMap((prop): PropDoc[] => {
        const declaration = prop.declarations?.find(inLibrary);
        if (!declaration || !ts.isPropertySignature(declaration)) return [];
        return [
          {
            name: prop.name,
            type: prop.name === "as" ? "element or component" : describe(declaration.type),
            required: !(prop.flags & ts.SymbolFlags.Optional),
            description: ts
              .displayPartsToString(prop.getDocumentationComment(checker))
              .replace(/\s+/g, " "),
          },
        ];
      });
    const element = asDefault?.isStringLiteral() ? asDefault.value : undefined;
    api[name] = {element, props};
  }
}

/** The type as the source has it, on one line. */
function describe(type: ts.TypeNode | undefined) {
  return (type?.getText() ?? "")
    .replace(/\/\*[^]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/^\| /, "")
    .trim();
}

const id = "virtual:api";

/** Makes the API available as `virtual:api`, read again when the library's source changes. */
export function api(): Plugin {
  return {
    name: "solid-bootstrap-api",
    resolveId: (name) => (name === id ? `\0${id}` : undefined),
    load: (name) =>
      name === `\0${id}` ? `export default ${JSON.stringify(readApi())}` : undefined,
    hotUpdate({file}) {
      if (!path.resolve(file).startsWith(path.resolve(source))) return;
      const module = this.environment.moduleGraph.getModuleById(`\0${id}`);
      if (module) this.environment.moduleGraph.invalidateModule(module);
    },
  };
}
