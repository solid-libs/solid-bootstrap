import {omit} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {useBootstrapPrefix} from "../ThemeProvider.jsx";
import type {BsProps, PolymorphicProps} from "../types.js";

interface StyledOptions<P, Default extends ValidComponent> {
  as: Default;
  /** Bootstrap's name for the component, which `bsPrefix` and themes can replace. */
  prefix: string;
  /** Props that choose classes, and are not passed to the element. */
  own?: readonly (keyof P & string)[];
  /** Classes to add. Defaults to the prefix. */
  class?: (props: P, prefix: string) => JSX.ClassValue;
  role?: JSX.HTMLAttributes<HTMLElement>["role"];
}

/** A component that renders one element, with classes that depend on its props. */
export function createStyledComponent<P extends object, Default extends ValidComponent>(
  options: StyledOptions<P, Default>,
) {
  return function StyledComponent<T extends ValidComponent = Default>(
    props: PolymorphicProps<T, P & BsProps>,
  ): JSX.Element {
    const own = props as P & BsProps & {as?: ValidComponent; role?: typeof options.role};
    const prefix = useBootstrapPrefix(() => own.bsPrefix, options.prefix);
    // `dynamic` has a `static` option, for use with `isStatic(props, "as")`. Do not add it: for spread
    // props the server and client disagree on what is static, and the page then fails to hydrate.
    const Tag = dynamic<ValidComponent>(() => own.as ?? options.as);
    const rest = omit(
      own as Record<string, unknown>,
      "as",
      "bsPrefix",
      "class",
      ...(options.own ?? []),
    );

    return (
      <Tag
        {...rest}
        role={own.role ?? options.role}
        class={[own.class, options.class ? options.class(own, prefix()) : prefix()]}
      />
    );
  };
}

/** A component that only adds a Bootstrap class to an element. */
export const createBsComponent = <Default extends ValidComponent = "div">(
  prefix: string,
  as: Default = "div" as Default,
  extraClass?: string,
) =>
  createStyledComponent<BsProps, Default>({
    as,
    prefix,
    class: (_, name) => [extraClass, name],
  });
