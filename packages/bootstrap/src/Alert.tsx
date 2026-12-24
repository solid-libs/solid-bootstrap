import {createSignal, omit, Show} from "solid-js";
import type {JSX} from "@solidjs/web";
import {Anchor} from "./Anchor.jsx";
import {CloseButton, type CloseButtonVariant} from "./CloseButton.jsx";
import {createBsComponent} from "./internal/createBsComponent.jsx";
import {createControllable} from "./internal/createControllable.js";
import {clearOnUnmount, createTransition} from "./internal/createTransition.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, TransitionCallbacks, Variant} from "./types.js";

export interface AlertProps
  extends
    BsProps,
    TransitionCallbacks,
    Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "onClose"> {
  ref?: JSX.Ref<HTMLDivElement>;
  /** Defaults to `primary`. Pass an empty string for no variant class. */
  variant?: Variant;
  /** Shows a close button. */
  dismissible?: boolean;
  show?: boolean;
  /** Defaults to true. */
  defaultShow?: boolean;
  /** Called with `false` when the close button is clicked. */
  onClose?: (show: boolean, event: Event) => void;
  /** Defaults to `Close alert`. */
  closeLabel?: string;
  closeVariant?: CloseButtonVariant;
  /** Fade in and out. Defaults to true. */
  transition?: boolean;
}

function AlertRoot(props: AlertProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "alert");
  const [node, setNode] = createSignal<HTMLElement>();
  const [show, setShow] = createControllable<boolean, [Event]>(
    () => props.show,
    () => props.defaultShow ?? true,
    () => props.onClose,
  );
  const transition = createTransition({
    in: show,
    node,
    unmountOnExit: () => true,
    callbacks: props,
  });
  clearOnUnmount(transition.mounted, () => setNode(undefined));
  const animated = () => props.transition !== false;
  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "ref",
    "variant",
    "dismissible",
    "show",
    "defaultShow",
    "onClose",
    "closeLabel",
    "closeVariant",
    "transition",
    "children",
    "onEnter",
    "onEntering",
    "onEntered",
    "onExit",
    "onExiting",
    "onExited",
  );

  return (
    <Show when={transition.mounted()}>
      <div
        role="alert"
        {...rest}
        ref={[setNode, props.ref]}
        class={[
          props.class,
          prefix(),
          props.variant !== "" && `${prefix()}-${props.variant ?? "primary"}`,
          props.dismissible && `${prefix()}-dismissible`,
          {fade: animated(), show: animated() && transition.shown()},
        ]}
      >
        <Show when={props.dismissible}>
          <CloseButton
            onClick={(event) => setShow(false, event)}
            aria-label={props.closeLabel ?? "Close alert"}
            variant={props.closeVariant}
          />
        </Show>
        {props.children}
      </div>
    </Show>
  );
}

export const AlertHeading = createBsComponent("alert-heading", "div", "h4");
export const AlertLink = createBsComponent("alert-link", Anchor);

export const Alert = Object.assign(AlertRoot, {Heading: AlertHeading, Link: AlertLink});
