import {omit} from "solid-js";
import {dynamic, type ValidComponent} from "@solidjs/web";
import {useBreakpoints, type Breakpoint} from "./internal/breakpoints.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, PolymorphicProps} from "./types.js";

export type Gap = 0 | 1 | 2 | 3 | 4 | 5;

export interface StackOwnProps extends BsProps {
  /** Defaults to `vertical`. */
  direction?: "horizontal" | "vertical";
  /** Space between items, optionally per breakpoint. */
  gap?: Gap | Partial<Record<Breakpoint, Gap>>;
}

export type StackProps<T extends ValidComponent = "div"> = PolymorphicProps<T, StackOwnProps>;

export function Stack<T extends ValidComponent = "div">(props: StackProps<T>) {
  const own = props as StackProps<ValidComponent>;
  const vertical = useBootstrapPrefix(() => own.bsPrefix, "vstack");
  const horizontal = useBootstrapPrefix(() => own.bsPrefix, "hstack");
  const {names, infix} = useBreakpoints();
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const rest = omit(own, "as", "bsPrefix", "class", "direction", "gap");

  const gaps = () => {
    const gap = own.gap;
    if (typeof gap !== "object") return gap != null && `gap-${gap}`;
    return names.map((name) => {
      const value = (gap as Record<string, Gap | undefined>)[name];
      return value != null && `gap${infix(name)}-${value}`;
    });
  };

  return (
    <Tag
      {...rest}
      class={[own.class, own.direction === "horizontal" ? horizontal() : vertical(), gaps()]}
    />
  );
}
