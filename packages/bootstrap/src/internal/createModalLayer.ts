import {createEffect, createMemo, type Accessor} from "solid-js";
import {createLatest} from "./createLatest.js";
import {getTabbable, isTopModal, pushLayer} from "./layers.js";
import {lockScroll} from "./scrollLock.js";

export interface ModalLayerOptions {
  /** True from the start of the enter transition to the end of the exit transition. Must be a memo. */
  mounted: Accessor<boolean>;
  /** Whether the modal should be open. */
  wanted: () => boolean;
  node: () => HTMLElement | undefined;
  onEscape: (event: KeyboardEvent) => void;
  onShow: () => (() => void) | undefined;
  autoFocus: () => boolean;
  enforceFocus: () => boolean;
  restoreFocus: () => boolean;
  restoreFocusOptions: () => FocusOptions | undefined;
  lockScroll: () => boolean;
}

/** Everything a modal does to the page around it. For Modal and Offcanvas. */
export function createModalLayer(options: ModalLayerOptions) {
  let opener: globalThis.Element | null = null;
  const latest = createLatest(() => ({
    onShow: options.onShow(),
    autoFocus: options.autoFocus(),
    restoreFocus: options.restoreFocus(),
    restoreFocusOptions: options.restoreFocusOptions(),
    lockScroll: options.lockScroll(),
  }));
  const attached = createMemo(() => (options.mounted() ? options.node() : undefined));

  // Runs before the modal's content can take focus.
  createEffect(
    () => options.mounted(),
    (mounted) => {
      if (mounted) opener = document.activeElement;
    },
  );

  createEffect(
    () => attached(),
    (node) => {
      if (!node) return;
      const removeLayer = pushLayer({
        onEscape: (event) => {
          if (options.wanted()) options.onEscape(event);
        },
        modal: {node, trapped: () => options.enforceFocus()},
      });
      const unlock = latest().lockScroll ? lockScroll() : undefined;
      return () => {
        removeLayer();
        unlock?.();
        const {activeElement} = document;
        const focusLost =
          !activeElement || activeElement === document.body || node.contains(activeElement);
        if (latest().restoreFocus && focusLost && opener instanceof HTMLElement) {
          opener.focus(latest().restoreFocusOptions);
        }
      };
    },
  );

  createEffect(
    () => [attached(), options.wanted()] as const,
    ([node, wanted]) => {
      if (!node || !wanted) return;
      latest().onShow?.();
      if (!latest().autoFocus || !isTopModal(node) || node.contains(document.activeElement)) return;
      const first = node.querySelector<HTMLElement>("[autofocus]") ?? getTabbable(node)[0] ?? node;
      first.focus();
    },
  );
}
