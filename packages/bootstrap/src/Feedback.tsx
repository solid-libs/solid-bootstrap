import type {ComponentProps} from "@solidjs/web";
import {createStyledComponent} from "./internal/createBsComponent.jsx";

export type FeedbackType = "valid" | "invalid";

export interface FeedbackOwnProps {
  /** Defaults to `valid`. */
  type?: FeedbackType;
  /** Shows the message as a tooltip. The parent needs `position: relative`. */
  tooltip?: boolean;
}

/** A message that Bootstrap shows next to a valid or invalid control. */
export const Feedback = createStyledComponent<FeedbackOwnProps, "div">({
  as: "div",
  prefix: "feedback",
  own: ["type", "tooltip"],
  class: ({type = "valid", tooltip}) => `${type}-${tooltip ? "tooltip" : "feedback"}`,
});
export type FeedbackProps = ComponentProps<typeof Feedback<"div">>;
