import type {JSX} from "@solidjs/web";

type Style = JSX.CSSProperties | string | undefined;

const toText = (style: Style) =>
  typeof style === "object"
    ? Object.entries(style)
        .map(([name, value]) => (value == null ? "" : `${name}:${value}`))
        .join(";")
    : (style ?? "");

/** Combines two `style` values, either of which may be a string. The second wins. */
export const mergeStyles = (first: Style, second: Style): JSX.CSSProperties | string =>
  typeof first === "string" || typeof second === "string"
    ? `${toText(first)};${toText(second)}`
    : {...first, ...second};
