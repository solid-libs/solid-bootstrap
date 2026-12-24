import {omit} from "solid-js";
import {dynamic, type ValidComponent} from "@solidjs/web";
import {createColClasses, type ColSizes} from "./internal/breakpoints.js";
import type {BsProps, PolymorphicProps} from "./types.js";

/** Sizes from each breakpoint up: columns, `true` to share the space, or `auto` to fit. */
export interface ColOwnProps extends BsProps, ColSizes {}

export type ColProps<T extends ValidComponent = "div"> = PolymorphicProps<T, ColOwnProps>;

export function Col<T extends ValidComponent = "div">(props: ColProps<T>) {
  const own = props as ColProps<ValidComponent>;
  const {classes, keys} = createColClasses(own);
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const rest = omit(own as Record<string, unknown>, "as", "bsPrefix", "class", ...keys);

  return <Tag {...rest} class={[own.class, classes({fallback: true})]} />;
}
