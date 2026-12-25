import {children, createEffect, createMemo} from "solid-js";
import type {Element} from "../types.js";
import {findElement} from "./findElement.js";

export type TransitionChildren = Element | ((props: {class: string}) => Element);

/**
 * The child of Fade or Collapse. An element has the transition's classes set on it directly. A
 * function receives them instead, which also gives server-rendered HTML the right ones.
 */
export function createTransitionChild(options: {
  child: () => TransitionChildren;
  mounted: () => boolean;
  /** The classes to have now, and all the ones that may come and go. */
  class: () => string;
  managed: string[];
}) {
  const injected = {
    get class() {
      return options.class();
    },
  };
  const resolved = children(() => {
    if (!options.mounted()) return undefined;
    const child = options.child();
    return typeof child === "function" ? child(injected) : child;
  });
  const node = createMemo(() => findElement(resolved.toArray()));

  createEffect(
    () => [node(), options.class().split(" ")] as const,
    ([element, current]) => {
      for (const name of options.managed) element?.classList.toggle(name, current.includes(name));
    },
  );
  return {node, resolved};
}
