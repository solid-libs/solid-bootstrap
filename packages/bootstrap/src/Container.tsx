import type {ComponentProps} from "@solidjs/web";
import {createStyledComponent} from "./internal/createBsComponent.jsx";
import type {Breakpoint} from "./internal/breakpoints.js";
import type {LiteralUnion} from "./types.js";

export interface ContainerOwnProps {
  /** Full width always, or up to a breakpoint. */
  fluid?: boolean | LiteralUnion<Exclude<Breakpoint, "xs">>;
}

export const Container = createStyledComponent<ContainerOwnProps, "div">({
  as: "div",
  prefix: "container",
  own: ["fluid"],
  class: ({fluid}, prefix) =>
    fluid ? `${prefix}-${typeof fluid === "string" ? fluid : "fluid"}` : prefix,
});
export type ContainerProps = ComponentProps<typeof Container<"div">>;
