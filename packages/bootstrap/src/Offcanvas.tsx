import {createEffect, createMemo, createSignal, omit, Show} from "solid-js";
import {Portal, type JSX} from "@solidjs/web";
import {createBsComponent} from "./internal/createBsComponent.jsx";
import {createModalLayer} from "./internal/createModalLayer.js";
import {clearOnUnmount, createTransition, TRANSITION_KEYS} from "./internal/createTransition.js";
import {resolveContainer} from "./internal/resolveContainer.js";
import {ModalContext} from "./ModalContext.js";
import {OffcanvasHeader} from "./ModalHeader.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, Container, LiteralUnion, TransitionCallbacks} from "./types.js";

export interface OffcanvasProps
  extends
    BsProps,
    TransitionCallbacks,
    Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "style"> {
  show?: boolean;
  /** Called when the user asks to close it. Set `show` to false in response. */
  onHide?: () => void;
  /** Called each time it opens. */
  onShow?: () => void;
  /** Defaults to `start`. */
  placement?: "start" | "end" | "top" | "bottom";
  /** The breakpoint from which the content is shown in place instead. */
  responsive?: LiteralUnion<"sm" | "md" | "lg" | "xl" | "xxl">;
  /** Let the page scroll, and Tab leave, while it is open. */
  scroll?: boolean;
  /** Use `static` for a backdrop that does not close it when clicked. */
  backdrop?: boolean | "static";
  backdropClass?: JSX.ClassValue;
  /** Close with the Escape key. Defaults to true. */
  keyboard?: boolean;
  /** Call `event.preventDefault()` to keep it open. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Focus the first control when opened. Defaults to true. */
  autoFocus?: boolean;
  /** Keep the Tab key inside. Defaults to true, unless `scroll` is set. */
  enforceFocus?: boolean;
  /** Return focus to where it was after closing. Defaults to true. */
  restoreFocus?: boolean;
  restoreFocusOptions?: FocusOptions;
  /** Where to render it. Defaults to `<body>`. */
  container?: Container;
  /**
   * Render it where it is written, and keep it there while closed. Always so with `responsive` and
   * in `Navbar.Offcanvas`. `container` is then not used.
   */
  renderStaticNode?: boolean;
  style?: JSX.CSSProperties;
  ref?: JSX.Ref<HTMLDivElement>;
}

/** Bootstrap's class for each point of the transition. */
const PHASE_CLASSES = {
  exited: "",
  entering: "showing",
  entered: "show",
  exiting: "show hiding",
};

function OffcanvasRoot(props: OffcanvasProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "offcanvas");
  const [node, setNode] = createSignal<HTMLElement>();
  const [backdropNode, setBackdropNode] = createSignal<HTMLElement>();
  const inPlace = () => !!props.responsive || !!props.renderStaticNode;

  const transition = createTransition({
    in: () => props.show,
    node,
    alsoAnimated: () => [backdropNode()],
    appear: () => true,
    mountOnEnter: () => !inPlace(),
    unmountOnExit: () => !inPlace(),
    callbacks: props,
  });
  const open = createMemo(() => transition.wanted() || transition.phase() !== "exited");
  const trapped = () => props.enforceFocus !== false && !props.scroll;
  const hide = () => props.onHide?.();

  clearOnUnmount(transition.mounted, () => setNode(undefined));

  createModalLayer({
    mounted: open,
    wanted: transition.wanted,
    node,
    onEscape: (event) => {
      if (props.keyboard === false) return;
      props.onEscapeKeyDown?.(event);
      if (!event.defaultPrevented) hide();
    },
    onShow: () => props.onShow,
    autoFocus: () => props.autoFocus !== false,
    enforceFocus: trapped,
    restoreFocus: () => props.restoreFocus !== false,
    restoreFocusOptions: () => props.restoreFocusOptions,
    lockScroll: () => !props.scroll,
  });

  // Once the window is wide enough to show the content in place, there is nothing left to close.
  createEffect(
    () => (inPlace() && transition.wanted() ? node() : undefined),
    (element) => {
      if (!element) return;
      const check = () => {
        if (getComputedStyle(element).position !== "fixed") hide();
      };
      check();
      window.addEventListener("resize", check);
      return () => window.removeEventListener("resize", check);
    },
  );

  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "show",
    "onHide",
    "onShow",
    "placement",
    "responsive",
    "scroll",
    "backdrop",
    "backdropClass",
    "keyboard",
    "onEscapeKeyDown",
    "autoFocus",
    "enforceFocus",
    "restoreFocus",
    "restoreFocusOptions",
    "container",
    "renderStaticNode",
    "style",
    "ref",
    ...TRANSITION_KEYS,
  );

  const Content = () => (
    <ModalContext value={{hide}}>
      <Show when={open() && props.backdrop !== false}>
        <div
          ref={setBackdropNode}
          class={[`${prefix()}-backdrop fade`, {show: transition.shown()}, props.backdropClass]}
          onClick={() => {
            if (props.backdrop !== "static") hide();
          }}
        />
      </Show>
      <div
        tabindex="-1"
        {...rest}
        ref={[setNode, props.ref]}
        role={open() ? (props.role ?? "dialog") : undefined}
        aria-modal={open() && trapped() ? "true" : undefined}
        // Visible from the start, so that it can take focus.
        style={{...props.style, visibility: open() ? "visible" : props.style?.visibility}}
        class={[
          props.class,
          props.responsive ? `${prefix()}-${props.responsive}` : prefix(),
          `${prefix()}-${props.placement ?? "start"}`,
          PHASE_CLASSES[transition.phase()],
        ]}
      />
    </ModalContext>
  );

  return (
    <Show
      when={inPlace()}
      fallback={
        <Show when={transition.mounted()}>
          <Portal mount={resolveContainer(props.container)}>
            <Content />
          </Portal>
        </Show>
      }
    >
      <Content />
    </Show>
  );
}

export const Offcanvas = Object.assign(OffcanvasRoot, {
  Body: createBsComponent("offcanvas-body"),
  Header: OffcanvasHeader,
  Title: createBsComponent("offcanvas-title", "div", "h5"),
});
