import {existsSync, readFileSync} from "node:fs";

// Runs after the build. Our own tests use the source, so they cannot notice a wrong entry here:
// it breaks only the development server of apps that install the package.
const file = (path: string) => new URL(path, import.meta.url);
const {exports} = JSON.parse(readFileSync(file("package.json"), "utf8")) as {
  exports: Record<string, Record<string, string>>;
};
const missing = Object.values(exports)
  .flatMap((conditions) => Object.values(conditions))
  .filter((path) => !existsSync(file(path)));
if (missing.length) throw new Error(`package.json exports missing files: ${missing.join(", ")}`);
