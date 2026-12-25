import type {TransitionCallbacks} from "../types.js";
import {createTransition, type TransitionOptions} from "./createTransition.js";

export interface CollapseOptions extends TransitionCallbacks {
  /** Animate on first render too. */
  appear?: boolean;
  /** Do not render the content until it is first shown. */
  mountOnEnter?: boolean;
  /** Remove the content after it collapses. */
  unmountOnExit?: boolean;
  /** Which way to collapse. Defaults to `height`. */
  dimension?: "height" | "width";
}

const CLASSES = {
  exited: "collapse",
  entering: "collapsing",
  entered: "collapse show",
  exiting: "collapsing",
};

/** Bootstrap's collapse: the element's size is animated to and from that of its content. */
export function createCollapse(
  props: CollapseOptions,
  options: Pick<TransitionOptions, "in" | "node">,
) {
  const dimension = () => props.dimension ?? "height";

  /** Sets the size, then calls the user's own callback. */
  const resize = (
    size: (element: HTMLElement, dimension: "height" | "width") => string,
    callback: ((node: HTMLElement, appearing: boolean) => void) | undefined,
  ) => {
    const side = dimension();
    return (element: HTMLElement, appearing = false) => {
      element.style[side] = size(element, side);
      callback?.(element, appearing);
    };
  };

  const transition = createTransition({
    ...options,
    appear: () => props.appear,
    mountOnEnter: () => props.mountOnEnter,
    unmountOnExit: () => props.unmountOnExit,
    callbacks: {
      get onEnter() {
        return resize(() => "0", props.onEnter);
      },
      get onEntering() {
        return resize(
          (element, side) => `${side === "height" ? element.scrollHeight : element.scrollWidth}px`,
          props.onEntering,
        );
      },
      get onEntered() {
        return resize(() => "", props.onEntered);
      },
      get onExit() {
        return resize(
          (element, side) => `${element.getBoundingClientRect()[side]}px`,
          props.onExit,
        );
      },
      get onExiting() {
        return resize(() => "", props.onExiting);
      },
      get onExited() {
        return props.onExited;
      },
    },
  });

  const className = () =>
    CLASSES[transition.phase()] + (dimension() === "width" ? " collapse-horizontal" : "");
  return {mounted: transition.mounted, attach: transition.attach, class: className};
}
