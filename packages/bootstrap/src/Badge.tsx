import type {ComponentProps} from "@solidjs/web";
import {createStyledComponent} from "./internal/createBsComponent.jsx";
import type {Variant} from "./types.js";

export interface BadgeOwnProps {
  /** Defaults to `primary`. Pass an empty string for no background class. */
  bg?: Variant;
  /** Rounder corners. */
  pill?: boolean;
}

export const Badge = createStyledComponent<BadgeOwnProps, "span">({
  as: "span",
  prefix: "badge",
  own: ["bg", "pill"],
  class: ({bg = "primary", pill}, prefix) => [
    prefix,
    pill && "rounded-pill",
    bg && `text-bg-${bg}`,
  ],
});
export type BadgeProps = ComponentProps<typeof Badge<"span">>;
