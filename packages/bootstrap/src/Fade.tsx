import {children, createEffect, createSignal} from "solid-js";
import {createTransition} from "./internal/createTransition.js";
import {findElement} from "./internal/findElement.js";
import type {Element, TransitionCallbacks} from "./types.js";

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
  children: Element | ((props: {class: string}) => Element);
}

export function Fade(props: FadeProps) {
  const [node, setNode] = createSignal<HTMLElement>();
  const transition = createTransition({
    in: () => props.in,
    node,
    appear: () => props.appear,
    mountOnEnter: () => props.mountOnEnter,
    unmountOnExit: () => props.unmountOnExit,
    callbacks: props,
  });
  const injected = {
    get class() {
      return transition.shown() ? "fade show" : "fade";
    },
  };
  const resolved = children(() => {
    if (!transition.mounted()) return undefined;
    const child = props.children;
    return typeof child === "function" ? child(injected) : child;
  });

  createEffect(
    () => findElement(resolved.toArray()),
    (element) => void setNode(element),
  );
  createEffect(
    () => [node(), transition.shown()] as const,
    ([element, shown]) => {
      element?.classList.add("fade");
      element?.classList.toggle("show", shown);
    },
  );

  return <>{resolved()}</>;
}
