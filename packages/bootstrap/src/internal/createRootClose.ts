import {createEffect} from "solid-js";
import {pushLayer} from "./layers.js";

export type RootCloseEvent = "click" | "mousedown";

/** Calls `onClose` for a click outside `node` and `trigger`, or Escape. */
export function createRootClose(options: {
  node: () => HTMLElement | undefined;
  /** An element that opens and closes `node` itself. */
  trigger?: () => HTMLElement | undefined;
  enabled: () => boolean;
  event: () => RootCloseEvent;
  onClose: (event: Event) => void;
}) {
  createEffect(
    () =>
      [
        options.enabled() ? options.node() : undefined,
        options.event(),
        options.trigger?.(),
      ] as const,
    ([node, type, trigger]) => {
      if (!node) return;
      const controller = new AbortController();
      const {signal} = controller;
      const openedAt = performance.now();
      // The clicked element may have been replaced by now, so look at where the event has been.
      const isInside = (event: Event) => {
        const path = event.composedPath();
        return path.includes(node) || (!!trigger && path.includes(trigger));
      };
      let pressedInside = false;

      document.addEventListener(
        "mousedown",
        (event) => {
          pressedInside = isInside(event);
        },
        {signal, capture: true},
      );
      document.addEventListener(
        type,
        (event) => {
          const ignore = pressedInside || isInside(event);
          pressedInside = false;
          const modified = event.metaKey || event.altKey || event.ctrlKey || event.shiftKey;
          // The click that opened the overlay may still be on its way here.
          if (ignore || modified || event.button !== 0 || event.timeStamp <= openedAt) return;
          options.onClose(event);
        },
        {signal},
      );
      const removeLayer = pushLayer({
        onEscape: (event) => {
          event.preventDefault();
          options.onClose(event);
        },
      });
      return () => {
        controller.abort();
        removeLayer();
      };
    },
  );
}
