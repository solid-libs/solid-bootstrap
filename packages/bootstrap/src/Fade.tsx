import {createTransition} from "./internal/createTransition.js";
import {createTransitionChild, type TransitionChildren} from "./internal/createTransitionChild.js";
import type {TransitionCallbacks} from "./types.js";

export interface FadeProps extends TransitionCallbacks {
  /** Shows the child. */
  in?: boolean;
  /** Fade in on first render too. */
  appear?: boolean;
  /** Do not render the child until it is first shown. */
  mountOnEnter?: boolean;
  /** Remove the child after it fades out. */
  unmountOnExit?: boolean;
  /**
   * One element, or a function that receives the class to apply. The function form also gives
   * server-rendered HTML the right classes.
   */
  children: TransitionChildren;
}

export function Fade(props: FadeProps) {
  const transition = createTransition({
    in: () => props.in,
    appear: () => props.appear,
    mountOnEnter: () => props.mountOnEnter,
    unmountOnExit: () => props.unmountOnExit,
    callbacks: props,
  });
  const child = createTransitionChild({
    child: () => props.children,
    mounted: transition.mounted,
    class: () => (transition.shown() ? "fade show" : "fade"),
    managed: ["fade", "show"],
  });
  transition.attach(child.node);
  return <>{child.resolved()}</>;
}
