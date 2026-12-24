import {omit} from "solid-js";
import type {JSX} from "@solidjs/web";
import type {LiteralUnion} from "./types.js";

export type CloseButtonVariant = LiteralUnion<"white">;

export interface CloseButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: JSX.Ref<HTMLButtonElement>;
  /** Omit for the default dark icon. */
  variant?: CloseButtonVariant;
}

export function CloseButton(props: CloseButtonProps) {
  const rest = omit(props, "variant", "class", "aria-label");

  return (
    <button
      type="button"
      {...rest}
      aria-label={props["aria-label"] ?? "Close"}
      class={["btn-close", props.variant && `btn-close-${props.variant}`, props.class]}
    />
  );
}
