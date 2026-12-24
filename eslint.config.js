import solid from "eslint-plugin-solid/configs/v2-strict";
import ts from "typescript-eslint";

export default ts.config({ignores: ["**/dist/**", "**/.solid/**"]}, ...ts.configs.recommended, {
  files: ["**/*.{ts,tsx}"],
  ...solid,
  languageOptions: {...solid.languageOptions, parser: ts.parser},
});
