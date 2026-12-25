import type {JSX} from "@solidjs/web";
import type {LiteralUnion} from "../types.js";
import type {Placement} from "./createFloating.js";

export type DropDirection = "up" | "up-centered" | "start" | "end" | "down" | "down-centered";
export type AlignDirection = "start" | "end";
/** One alignment, or one that applies from a breakpoint up, such as `{lg: "end"}`. */
export type AlignType =
  AlignDirection | Partial<Record<LiteralUnion<"sm" | "md" | "lg" | "xl" | "xxl">, AlignDirection>>;

/** Alignment follows the page's direction by itself; the sides do not. */
export function dropdownPlacement(
  drop: DropDirection,
  align: AlignDirection,
  isRTL: boolean,
): Placement {
  switch (drop) {
    case "up":
      return `top-${align}`;
    case "up-centered":
      return "top";
    case "down-centered":
      return "bottom";
    case "end":
      return `${isRTL ? "left" : "right"}-${align}`;
    case "start":
      return `${isRTL ? "right" : "left"}-${align}`;
    default:
      return `bottom-${align}`;
  }
}

/** Bootstrap's classes for `align`. */
export function alignClasses(align: AlignType | undefined, prefix: string): JSX.ClassValue {
  if (typeof align !== "object") return align === "end" && `${prefix}-end`;
  const [breakpoint, direction] = Object.entries(align)[0] ?? [];
  if (!breakpoint) return undefined;
  // To start at a breakpoint is to end below it.
  return [direction === "start" && `${prefix}-end`, `${prefix}-${breakpoint}-${direction}`];
}
