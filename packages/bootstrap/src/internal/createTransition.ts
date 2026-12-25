import {createEffect, createMemo, createSignal, onFlush, untrack} from "solid-js";
import {createLatest} from "./createLatest.js";
import type {TransitionCallbacks} from "../types.js";

/** Resolves when the CSS transitions and animations now running on `nodes` have ended. */
export function transitionsEnded(nodes: readonly (Element | null | undefined)[]): Promise<unknown> {
  const running = nodes
    .flatMap((node) => node?.getAnimations() ?? [])
    .map((animation) => ({animation, end: Number(animation.effect?.getComputedTiming().endTime)}))
    .filter(({end}) => Number.isFinite(end));
  if (!running.length) return Promise.resolve();
  // Browsers pause animation frames in background tabs, so do not rely on `finished` alone.
  const longest = Math.max(...running.map(({end}) => end));
  return Promise.race([
    Promise.allSettled(running.map(({animation}) => animation.finished)),
    new Promise((resolve) => setTimeout(resolve, longest + 100)),
  ]);
}

export interface TransitionOptions {
  in: () => boolean | undefined;
  /** The element passed to callbacks. Nothing runs until it exists. Or pass it to `attach`. */
  node?: () => HTMLElement | undefined;
  /** Other elements whose CSS transitions are part of this one. */
  alsoAnimated?: () => (Element | null | undefined)[];
  /** Play the enter transition when first rendered with `in`. */
  appear?: () => boolean | undefined;
  mountOnEnter?: () => boolean | undefined;
  unmountOnExit?: () => boolean | undefined;
  callbacks: TransitionCallbacks;
}

export type Phase = "exited" | "entering" | "entered" | "exiting";

/**
 * Drives a Bootstrap show/hide transition. `mounted` says whether to render the element and `shown`
 * whether it has the `show` class. The durations come from the CSS.
 */
export function createTransition(options: TransitionOptions) {
  const wanted = createMemo(() => !!options.in());
  const [phase, setPhase] = createSignal<Phase>(
    untrack(() => (wanted() && !options.appear?.() ? "entered" : "exited")),
  );
  const everWanted = createMemo<boolean>((previous) => !!previous || wanted());
  const mounted = createMemo(
    () =>
      wanted() ||
      phase() !== "exited" ||
      (!options.unmountOnExit?.() && (!options.mountOnEnter?.() || everWanted())),
  );
  const shown = () => phase() === "entering" || phase() === "entered";
  // The state machine itself is not reactive. `phase` publishes it for rendering.
  let current = untrack(phase);
  const enterPhase = (next: Phase) => {
    current = next;
    setPhase(next);
  };
  let appearing = true;
  const latestCallbacks = createLatest(() => {
    const {onEnter, onEntering, onEntered, onExit, onExiting, onExited} = options.callbacks;
    return {onEnter, onEntering, onEntered, onExit, onExiting, onExited};
  });

  const attach = (getNode: () => HTMLElement | undefined) => {
    createEffect(
      () => [wanted(), getNode()] as const,
      ([enter, node]) => {
        const first = appearing;
        if (node || !enter) appearing = false;
        const settled = enter ? "entered" : "exited";
        if (!node || current === settled) return;

        let live = true;
        if (enter) latestCallbacks().onEnter?.(node, first);
        else latestCallbacks().onExit?.(node);
        // After this flush, because the starting state has to be in the page first.
        onFlush(() => {
          if (!live) return;
          // Make the browser apply the starting styles, or there is nothing to transition from.
          void node.offsetWidth;
          enterPhase(enter ? "entering" : "exiting");
          onFlush(() => {
            if (!live) return;
            if (enter) latestCallbacks().onEntering?.(node, first);
            else latestCallbacks().onExiting?.(node);
            void transitionsEnded([node, ...(options.alsoAnimated?.() ?? [])]).then(() => {
              if (!live) return;
              enterPhase(settled);
              if (enter) latestCallbacks().onEntered?.(node, first);
              else latestCallbacks().onExited?.(node);
            });
          });
        });
        return () => {
          live = false;
        };
      },
    );
  };
  if (options.node) attach(options.node);

  return {mounted, shown, wanted, phase, attach};
}

/** Callback props that a component with a transition does not pass to its element. */
export const TRANSITION_KEYS = [
  "onEnter",
  "onEntering",
  "onEntered",
  "onExit",
  "onExiting",
  "onExited",
] as const;

/**
 * Forgets elements once they are removed. Refs are not called on removal, so without this the next
 * transition would start on the old element.
 */
export function clearOnUnmount(mounted: () => boolean, clear: () => void) {
  createEffect(
    () => mounted(),
    (isMounted) => {
      if (!isMounted) clear();
    },
  );
}
