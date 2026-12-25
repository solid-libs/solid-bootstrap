import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  omit,
  Show,
  useContext,
} from "solid-js";
import type {ComponentProps, JSX} from "@solidjs/web";
import {CloseButton, type CloseButtonVariant} from "./CloseButton.jsx";
import {createBsComponent, createStyledComponent} from "./internal/createBsComponent.jsx";
import {createLatest} from "./internal/createLatest.js";
import {clearOnUnmount, createTransition, TRANSITION_KEYS} from "./internal/createTransition.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, TransitionCallbacks, Variant} from "./types.js";

const ToastContext = createContext<{close: (event: Event) => void} | null>(null);

export interface ToastProps
  extends BsProps, TransitionCallbacks, Omit<JSX.HTMLAttributes<HTMLDivElement>, "class"> {
  ref?: JSX.Ref<HTMLDivElement>;
  /** Defaults to true. */
  show?: boolean;
  /** Fade in and out. Defaults to true. */
  animation?: boolean;
  /** Call `onClose` after `delay`. */
  autohide?: boolean;
  /** Milliseconds. Defaults to 5000. */
  delay?: number;
  /** Called by the close button, with its event, and by `autohide`. */
  onClose?: (event?: Event) => void;
  bg?: Variant;
}

function ToastRoot(props: ToastProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "toast");
  const [node, setNode] = createSignal<HTMLElement>();
  const show = () => props.show ?? true;
  const transition = createTransition({
    in: show,
    node,
    mountOnEnter: () => true,
    unmountOnExit: () => true,
    callbacks: props,
  });
  clearOnUnmount(transition.mounted, () => setNode(undefined));

  // Only `show` and `autohide` restart the timer.
  const latest = createLatest(() => ({delay: props.delay ?? 5000, onClose: props.onClose}));
  const running = createMemo(() => show() && !!props.autohide);
  createEffect(
    () => running(),
    (isRunning) => {
      if (!isRunning) return;
      const timer = setTimeout(() => latest().onClose?.(), latest().delay);
      return () => clearTimeout(timer);
    },
  );

  const context = {close: (event: Event) => props.onClose?.(event)};
  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "ref",
    "show",
    "animation",
    "autohide",
    "delay",
    "onClose",
    "bg",
    "role",
    "aria-live",
    "aria-atomic",
    ...TRANSITION_KEYS,
  );

  return (
    <Show when={transition.mounted()}>
      <ToastContext value={context}>
        <div
          {...rest}
          ref={[setNode, props.ref]}
          role={props.role ?? "alert"}
          aria-live={props["aria-live"] ?? "assertive"}
          aria-atomic={props["aria-atomic"] ?? "true"}
          class={[
            props.class,
            prefix(),
            // Bootstrap's `showing` makes a toast transparent, at either end of its life.
            {fade: props.animation !== false, show: true, showing: !transition.shown()},
            props.bg && `bg-${props.bg}`,
          ]}
        />
      </ToastContext>
    </Show>
  );
}

export interface ToastHeaderProps
  extends BsProps, Omit<JSX.HTMLAttributes<HTMLDivElement>, "class"> {
  ref?: JSX.Ref<HTMLDivElement>;
  /** Defaults to true. */
  closeButton?: boolean;
  closeLabel?: string;
  closeVariant?: CloseButtonVariant;
}

export function ToastHeader(props: ToastHeaderProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "toast-header");
  const toast = useContext(ToastContext);
  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "closeButton",
    "closeLabel",
    "closeVariant",
    "children",
  );

  return (
    <div {...rest} class={[props.class, prefix()]}>
      {props.children}
      <Show when={props.closeButton ?? true}>
        <CloseButton
          aria-label={props.closeLabel}
          variant={props.closeVariant}
          onClick={(event) => toast?.close(event)}
        />
      </Show>
    </div>
  );
}

const POSITIONS = {
  "top-start": "top-0 start-0",
  "top-center": "top-0 start-50 translate-middle-x",
  "top-end": "top-0 end-0",
  "middle-start": "top-50 start-0 translate-middle-y",
  "middle-center": "top-50 start-50 translate-middle",
  "middle-end": "top-50 end-0 translate-middle-y",
  "bottom-start": "bottom-0 start-0",
  "bottom-center": "bottom-0 start-50 translate-middle-x",
  "bottom-end": "bottom-0 end-0",
};
export type ToastPosition = keyof typeof POSITIONS;

export interface ToastContainerOwnProps {
  /** Where in its container the toasts go. */
  position?: ToastPosition;
  /** The CSS `position`. Bootstrap's default is `absolute`. */
  containerPosition?: "static" | "relative" | "absolute" | "fixed" | "sticky";
}

export const ToastContainer = createStyledComponent<ToastContainerOwnProps, "div">({
  as: "div",
  prefix: "toast-container",
  own: ["position", "containerPosition"],
  class: ({position, containerPosition}, prefix) => [
    prefix,
    position && POSITIONS[position],
    containerPosition && `position-${containerPosition}`,
  ],
});
export type ToastContainerProps = ComponentProps<typeof ToastContainer<"div">>;

export const Toast = Object.assign(ToastRoot, {
  Body: createBsComponent("toast-body"),
  Header: ToastHeader,
});
