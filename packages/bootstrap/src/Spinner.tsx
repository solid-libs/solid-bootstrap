import type {ComponentProps} from "@solidjs/web";
import {createStyledComponent} from "./internal/createBsComponent.jsx";
import type {Variant} from "./types.js";

export interface SpinnerOwnProps {
  /** Defaults to `border`. */
  animation?: "border" | "grow";
  size?: "sm";
  variant?: Variant;
}

export const Spinner = createStyledComponent<SpinnerOwnProps, "div">({
  as: "div",
  prefix: "spinner",
  own: ["animation", "size", "variant"],
  class: ({animation = "border", size, variant}, prefix) => [
    `${prefix}-${animation}`,
    size && `${prefix}-${animation}-${size}`,
    variant && `text-${variant}`,
  ],
});
export type SpinnerProps = ComponentProps<typeof Spinner<"div">>;
