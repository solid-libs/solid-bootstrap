import {omit} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {createPressable, PRESSABLE_KEYS, type PressableProps} from "./internal/createPressable.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, ButtonVariant, PolymorphicProps} from "./types.js";

export interface ButtonOwnProps extends BsProps {
  /** Defaults to `primary`. Pass an empty string for no variant class. */
  variant?: ButtonVariant;
  size?: "sm" | "lg";
  /** Shows the button as pressed. */
  active?: boolean;
  disabled?: boolean;
  /** Renders an `<a>` styled as a button. */
  href?: string;
}

export type ButtonProps<T extends ValidComponent = "button"> = PolymorphicProps<T, ButtonOwnProps>;

/** Also used by ToggleButton, whose `<label>` looks like a button. */
export const buttonClass = (props: ButtonOwnProps, prefix: string): JSX.ClassValue => [
  props.class,
  prefix,
  props.variant !== "" && `${prefix}-${props.variant ?? "primary"}`,
  props.size && `${prefix}-${props.size}`,
  {active: !!props.active},
];

export function Button<T extends ValidComponent = "button">(props: ButtonProps<T>) {
  const own = props as ButtonOwnProps & PressableProps & {as?: ValidComponent};
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "btn");
  const tag = () => own.as ?? (own.href != null ? "a" : "button");
  const Tag = dynamic<ValidComponent>(tag);
  const pressable = createPressable(own, tag);

  const rest = omit(own, "as", "bsPrefix", "variant", "size", "active", "class", ...PRESSABLE_KEYS);

  return (
    <Tag
      {...rest}
      {...pressable}
      class={[buttonClass(own, prefix()), {disabled: !!own.disabled && tag() !== "button"}]}
    />
  );
}
