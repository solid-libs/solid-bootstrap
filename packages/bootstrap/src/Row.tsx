import {omit} from "solid-js";
import {dynamic, type ValidComponent} from "@solidjs/web";
import {useBreakpoints, type Breakpoint, type ColumnCount} from "./internal/breakpoints.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, PolymorphicProps} from "./types.js";

export type RowColumns = ColumnCount | "auto" | {cols?: ColumnCount | "auto"};

/** The number of columns to show from each breakpoint up. */
export interface RowOwnProps extends BsProps, Partial<Record<Breakpoint, RowColumns>> {}

export type RowProps<T extends ValidComponent = "div"> = PolymorphicProps<T, RowOwnProps>;

export function Row<T extends ValidComponent = "div">(props: RowProps<T>) {
  const own = props as RowProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "row");
  const {names, infix} = useBreakpoints();
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const rest = omit(own as Record<string, unknown>, "as", "bsPrefix", "class", ...names);

  const columns = () =>
    names.map((name) => {
      const value = (own as Record<string, RowColumns | undefined>)[name];
      const count = typeof value === "object" ? value?.cols : value;
      return count != null && `${prefix()}-cols${infix(name)}-${count}`;
    });

  return <Tag {...rest} class={[own.class, prefix(), columns()]} />;
}
