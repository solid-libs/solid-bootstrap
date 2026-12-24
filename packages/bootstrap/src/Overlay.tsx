import {createSignal, Show} from "solid-js";
import {Portal, type JSX} from "@solidjs/web";
import type {ReferenceElement} from "@floating-ui/dom";
import {
  createFloating,
  type FloatingConfig,
  type Offset,
  type Placement,
} from "./internal/createFloating.js";
import {createRootClose, type RootCloseEvent} from "./internal/createRootClose.js";
import {clearOnUnmount, createTransition} from "./internal/createTransition.js";
import {resolveContainer} from "./internal/resolveContainer.js";
import {OverlayContext, type OverlayInjectedProps} from "./OverlayContext.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {Container, Element, TransitionCallbacks} from "./types.js";

export type OverlayChildren = Element | ((props: OverlayInjectedProps) => Element);

export interface OverlayProps extends TransitionCallbacks {
  show?: boolean;
  /** What to position against: an element, a virtual element, or a function returning one. */
  target: ReferenceElement | null | undefined | (() => ReferenceElement | null | undefined);
  /** Defaults to `top`. */
  placement?: Placement;
  /** Move to the opposite side when there is not enough room. */
  flip?: boolean;
  /** `[along the target's edge, away from the target]`. Tooltip and Popover have their own defaults. */
  offset?: Offset;
  /** Space to keep from the edge of the viewport. Defaults to 5. */
  containerPadding?: number;
  /** Options for Floating UI's `computePosition`. Its middleware runs after the built-in ones. */
  floatingConfig?: FloatingConfig;
  /** Where to render the overlay. Defaults to `<body>`. */
  container?: Container;
  /** Call `onHide` for a click outside the overlay, or Escape. */
  rootClose?: boolean;
  rootCloseDisabled?: boolean;
  rootCloseEvent?: RootCloseEvent;
  onHide?: (event: Event) => void;
  /** Fade in and out. Defaults to true. */
  transition?: boolean;
  /** The overlay's element. */
  ref?: (node: HTMLElement) => void;
  /**
   * A Tooltip or Popover. For anything else use a function, and pass its `ref`, `class` and `style`
   * to your element.
   */
  children: OverlayChildren;
}

export function Overlay(props: OverlayProps) {
  const popover = useBootstrapPrefix(() => undefined, "popover");
  const tooltip = useBootstrapPrefix(() => undefined, "tooltip");
  const [node, setNode] = createSignal<HTMLElement>();
  const [arrowNode, setArrowNode] = createSignal<HTMLElement>();

  const transition = createTransition({
    in: () => props.show,
    node,
    appear: () => true,
    mountOnEnter: () => true,
    unmountOnExit: () => true,
    callbacks: props,
  });
  clearOnUnmount(transition.mounted, () => {
    setNode(undefined);
    setArrowNode(undefined);
  });

  const defaultOffset = (): Offset => {
    const classes = node()?.classList;
    if (classes?.contains(popover())) return [0, 8];
    return classes?.contains(tooltip()) ? [0, 6] : [0, 0];
  };
  const floating = createFloating({
    target: () => (typeof props.target === "function" ? props.target() : props.target) ?? undefined,
    node,
    arrow: arrowNode,
    placement: () => props.placement ?? "top",
    offset: () => props.offset ?? defaultOffset(),
    flip: () => !!props.flip,
    padding: () => props.containerPadding ?? 5,
    config: () => props.floatingConfig,
  });

  createRootClose({
    node,
    enabled: () => !!props.rootClose && !props.rootCloseDisabled && transition.wanted(),
    event: () => props.rootCloseEvent ?? "click",
    onClose: (event) => props.onHide?.(event),
  });

  const injected: OverlayInjectedProps = {
    ref: (element) => {
      setNode(element);
      props.ref?.(element);
    },
    get class() {
      const fade = props.transition === false ? "" : "fade ";
      return fade + (transition.shown() ? "show" : "");
    },
    get style() {
      return floating.style();
    },
    get placement() {
      return floating.placement() ?? props.placement ?? "top";
    },
    arrowProps: {
      ref: (element) => void setArrowNode(element),
      get style(): JSX.CSSProperties {
        return floating.arrowStyle();
      },
    },
  };

  return (
    <Show when={transition.mounted()}>
      <Portal mount={resolveContainer(props.container)}>
        {typeof props.children === "function" ? (
          <OverlayContext value={null}>{props.children(injected)}</OverlayContext>
        ) : (
          <OverlayContext value={injected}>{props.children}</OverlayContext>
        )}
      </Portal>
    </Show>
  );
}
