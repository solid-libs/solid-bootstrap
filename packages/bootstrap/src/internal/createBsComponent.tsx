import {omit} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {useBootstrapPrefix} from "../ThemeProvider.jsx";
import type {BsProps, PolymorphicProps} from "../types.js";

/** A component that only adds a Bootstrap class to an element. */
export function createBsComponent<Default extends ValidComponent = "div">(
  defaultPrefix: string,
  defaultAs: Default = "div" as Default,
  extraClass?: string,
) {
  return function BsComponent<T extends ValidComponent = Default>(
    props: PolymorphicProps<T, BsProps>,
  ): JSX.Element {
    const own = props as PolymorphicProps<ValidComponent, BsProps>;
    const prefix = useBootstrapPrefix(() => own.bsPrefix, defaultPrefix);
    // `dynamic` has a `static` option, for use with `isStatic(props, "as")`. Do not add it: for spread
    // props the server and client disagree on what is static, and the page then fails to hydrate.
    const Tag = dynamic<ValidComponent>(() => own.as ?? defaultAs);
    const rest = omit(own, "as", "bsPrefix", "class");

    return <Tag {...rest} class={[own.class, extraClass, prefix()]} />;
  };
}
