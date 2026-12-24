import {omit} from "solid-js";
import {dynamic, type ValidComponent} from "@solidjs/web";
import {Button} from "./Button.jsx";
import {createColClasses, type ColSizes} from "./internal/breakpoints.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, ButtonVariant, PolymorphicProps, Variant} from "./types.js";

export interface PlaceholderOwnProps extends BsProps, ColSizes {
  /** For an element that contains placeholders: animates them. */
  animation?: "glow" | "wave";
  bg?: Variant;
  size?: "xs" | "sm" | "lg";
}

function createPlaceholder(props: PlaceholderOwnProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "placeholder");
  // `bsPrefix` is for the placeholder, not its column classes.
  const sizes = omit(props, "bsPrefix");
  const {classes, keys} = createColClasses(sizes);
  const rest = omit(
    props as Record<string, unknown>,
    "as",
    "bsPrefix",
    "class",
    "animation",
    "bg",
    "size",
    ...keys,
  );
  const className = () => [
    props.class,
    classes({fallback: false}),
    props.animation ? `${prefix()}-${props.animation}` : prefix(),
    props.size && `${prefix()}-${props.size}`,
    props.bg && `bg-${props.bg}`,
  ];
  return {rest, className};
}

export type PlaceholderProps<T extends ValidComponent = "span"> = PolymorphicProps<
  T,
  PlaceholderOwnProps
>;

function PlaceholderRoot<T extends ValidComponent = "span">(props: PlaceholderProps<T>) {
  const own = props as PlaceholderProps<ValidComponent>;
  const Tag = dynamic<ValidComponent>(() => own.as ?? "span");
  const {rest, className} = createPlaceholder(own);
  return <Tag {...rest} class={className()} />;
}

export type PlaceholderButtonProps<T extends ValidComponent = "button"> = PolymorphicProps<
  T,
  PlaceholderOwnProps & {variant?: ButtonVariant}
>;

export function PlaceholderButton<T extends ValidComponent = "button">(
  props: PlaceholderButtonProps<T>,
) {
  const own = props as PlaceholderButtonProps<ValidComponent>;
  const {rest, className} = createPlaceholder(own);
  return <Button {...rest} as={own.as ?? "button"} class={className()} disabled tabindex={-1} />;
}

export const Placeholder = Object.assign(PlaceholderRoot, {Button: PlaceholderButton});
