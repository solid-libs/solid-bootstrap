import {untrack} from "solid-js";
import type {JSX} from "@solidjs/web";
import {
  useBootstrapBreakpoints,
  useBootstrapMinBreakpoint,
  useBootstrapPrefix,
} from "../ThemeProvider.jsx";
import type {LiteralUnion} from "../types.js";

export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";
export type ColumnCount =
  number | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "11" | "12";

/** The theme's breakpoint names, with the part each adds to a class name. */
export function useBreakpoints() {
  const names = useBootstrapBreakpoints();
  const smallest = useBootstrapMinBreakpoint();
  const infix = (name: string) => (name === smallest() ? "" : `-${name}`);
  // They describe the stylesheet, so they are read once: they decide which props are ours.
  return {names: untrack(names), infix};
}

export type ColSize = boolean | "auto" | ColumnCount;
export type ColSpec =
  | ColSize
  | {
      span?: ColSize | null;
      offset?: ColumnCount;
      order?: LiteralUnion<"first" | "last"> | number;
    };
export type ColSizes = Partial<Record<Breakpoint, ColSpec>>;

/** Grid column classes for `xs` to `xxl` props. `keys` lists those props. */
export function createColClasses(props: ColSizes & {bsPrefix?: string}) {
  const {names, infix} = useBreakpoints();
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "col");

  const classes = (options: {fallback: boolean}): JSX.ClassValue => {
    const spans: string[] = [];
    const others: string[] = [];
    for (const name of names) {
      const value = (props as Record<string, ColSpec | null | undefined>)[name];
      const {span, offset, order} =
        typeof value === "object" && value ? value : {span: value as ColSize | undefined};
      const at = infix(name);
      if (span) spans.push(`${prefix()}${at}${span === true ? "" : `-${span}`}`);
      if (order != null) others.push(`order${at}-${order}`);
      if (offset != null) others.push(`offset${at}-${offset}`);
    }
    return [...spans, ...others, options.fallback && !spans.length && prefix()];
  };
  return {classes, keys: names};
}
