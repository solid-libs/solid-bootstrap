import type {ComponentProps} from "@solidjs/web";
import {createStyledComponent} from "./internal/createBsComponent.jsx";

export interface ButtonGroupOwnProps {
  size?: "sm" | "lg";
  vertical?: boolean;
}

export const ButtonGroup = createStyledComponent<ButtonGroupOwnProps, "div">({
  as: "div",
  prefix: "btn-group",
  own: ["size", "vertical"],
  role: "group",
  class: ({size, vertical}, prefix) => [
    vertical ? `${prefix}-vertical` : prefix,
    size && `${prefix}-${size}`,
  ],
});
export type ButtonGroupProps = ComponentProps<typeof ButtonGroup<"div">>;

export const ButtonToolbar = createStyledComponent<object, "div">({
  as: "div",
  prefix: "btn-toolbar",
  role: "toolbar",
});
export type ButtonToolbarProps = ComponentProps<typeof ButtonToolbar<"div">>;
