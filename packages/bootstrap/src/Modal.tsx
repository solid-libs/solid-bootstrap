import {createEffect, createSignal, omit, onFlush, Show} from "solid-js";
import {dynamic, Portal, type JSX, type ValidComponent} from "@solidjs/web";
import {createBsComponent} from "./internal/createBsComponent.jsx";
import {createModalLayer} from "./internal/createModalLayer.js";
import {clearOnUnmount, createTransition, transitionsEnded} from "./internal/createTransition.js";
import {resolveContainer} from "./internal/resolveContainer.js";
import {lockedScrollbarWidth} from "./internal/scrollLock.js";
import {ModalContext} from "./ModalContext.js";
import {ModalDialog, type ModalDialogProps} from "./ModalDialog.jsx";
import {ModalHeader} from "./ModalHeader.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, Container, TransitionCallbacks} from "./types.js";

export interface ModalOwnProps extends BsProps, TransitionCallbacks {
  show?: boolean;
  /** Called when the user asks to close the modal. Set `show` to false in response. */
  onHide?: () => void;
  /** Called each time the modal opens. */
  onShow?: () => void;
  /** Use `static` for a backdrop that does not close the modal when clicked. */
  backdrop?: boolean | "static";
  backdropClass?: JSX.ClassValue;
  /** Close with the Escape key. Defaults to true. */
  keyboard?: boolean;
  /** Call `event.preventDefault()` to keep the modal open. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Fade in and out. Defaults to true. */
  animation?: boolean;
  /** Focus the first control when opened. Defaults to true. */
  autoFocus?: boolean;
  /** Keep the Tab key inside the modal. Defaults to true. */
  enforceFocus?: boolean;
  /** Return focus to where it was after closing. Defaults to true. */
  restoreFocus?: boolean;
  restoreFocusOptions?: FocusOptions;
  /** Where to render the modal. Defaults to `<body>`. */
  container?: Container;
  /** Replaces `Modal.Dialog`. */
  dialogAs?: ValidComponent;
  dialogClass?: JSX.ClassValue;
  style?: JSX.CSSProperties;
  /** The `.modal` element. */
  ref?: JSX.Ref<HTMLDivElement>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

/** Other props go to the `.modal-dialog` element. */
export type ModalProps = ModalOwnProps & Omit<ModalDialogProps, keyof ModalOwnProps>;

const OWN_KEYS = [
  "show",
  "onHide",
  "onShow",
  "backdrop",
  "backdropClass",
  "keyboard",
  "onEscapeKeyDown",
  "animation",
  "autoFocus",
  "enforceFocus",
  "restoreFocus",
  "restoreFocusOptions",
  "container",
  "dialogAs",
  "dialogClass",
  "style",
  "ref",
  "class",
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
  "onEnter",
  "onEntering",
  "onEntered",
  "onExit",
  "onExiting",
  "onExited",
] as const;

function ModalRoot(props: ModalProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "modal");
  const [bouncing, setBouncing] = createSignal(false);
  const [backdropNode, setBackdropNode] = createSignal<HTMLElement>();
  const [node, setNode] = createSignal<HTMLElement>();
  const Dialog = dynamic<ValidComponent>(() => props.dialogAs ?? ModalDialog);
  const dialogOf = (modal: HTMLElement) => modal.firstElementChild ?? modal;

  const transition = createTransition({
    in: () => props.show,
    node,
    alsoAnimated: () => [node()?.firstElementChild, backdropNode()],
    appear: () => true,
    mountOnEnter: () => true,
    unmountOnExit: () => true,
    callbacks: props,
  });
  const animated = () => props.animation !== false;
  const hide = () => props.onHide?.();

  /** Bootstrap's hint that a static modal cannot be dismissed this way. */
  const bounce = () => {
    const modal = node();
    if (!modal || !animated()) return;
    setBouncing(true);
    onFlush(() => {
      void transitionsEnded([dialogOf(modal)]).then(() => setBouncing(false));
    });
  };

  clearOnUnmount(transition.mounted, () => {
    setNode(undefined);
    setBackdropNode(undefined);
  });

  createModalLayer({
    mounted: transition.mounted,
    wanted: transition.wanted,
    node,
    onEscape: (event) => {
      if (props.keyboard === false) {
        if (props.backdrop === "static") bounce();
        return;
      }
      props.onEscapeKeyDown?.(event);
      if (!event.defaultPrevented) hide();
    },
    onShow: () => props.onShow,
    autoFocus: () => props.autoFocus !== false,
    enforceFocus: () => props.enforceFocus !== false,
    restoreFocus: () => props.restoreFocus !== false,
    restoreFocusOptions: () => props.restoreFocusOptions,
    lockScroll: () => true,
  });

  // Keeps the dialog centred where it would be without the scrollbar changes, as Bootstrap does.
  createEffect(
    () => node(),
    (modal) => {
      if (!modal) return;
      const adjust = () => {
        const overflows = modal.scrollHeight > document.documentElement.clientHeight;
        const page = lockedScrollbarWidth();
        const own = modal.offsetWidth - modal.clientWidth;
        modal.style.paddingRight = page && !overflows ? `${page}px` : "";
        modal.style.paddingLeft = !page && overflows && own ? `${own}px` : "";
      };
      adjust();
      window.addEventListener("resize", adjust);
      return () => window.removeEventListener("resize", adjust);
    },
  );

  // Selecting text and letting go outside the dialog also produces a click on the backdrop.
  let pressedInside = false;
  const onBackdropClick = (event: MouseEvent) => {
    const ignore = pressedInside || event.target !== event.currentTarget;
    pressedInside = false;
    if (ignore || props.backdrop === false) return;
    if (props.backdrop === "static") bounce();
    else hide();
  };

  const rest = omit(props, ...OWN_KEYS);

  return (
    <Show when={transition.mounted()}>
      <Portal mount={resolveContainer(props.container)}>
        <ModalContext value={{hide}}>
          <Show when={props.backdrop !== false}>
            <div
              ref={setBackdropNode}
              class={[
                `${prefix()}-backdrop`,
                {fade: animated(), show: transition.shown()},
                props.backdropClass,
              ]}
            />
          </Show>
          <div
            ref={[setNode, props.ref]}
            role="dialog"
            aria-modal="true"
            aria-label={props["aria-label"]}
            aria-labelledby={props["aria-labelledby"]}
            aria-describedby={props["aria-describedby"]}
            tabindex="-1"
            style={{display: "block", ...props.style}}
            class={[
              props.class,
              prefix(),
              {
                fade: animated(),
                show: transition.shown(),
                [`${prefix()}-static`]: bouncing(),
              },
            ]}
            onMouseDown={(event) => {
              pressedInside = event.target !== event.currentTarget;
            }}
            onClick={onBackdropClick}
          >
            <Dialog {...rest} class={props.dialogClass} />
          </div>
        </ModalContext>
      </Portal>
    </Show>
  );
}

export const Modal = Object.assign(ModalRoot, {
  Body: createBsComponent("modal-body"),
  Dialog: ModalDialog,
  Footer: createBsComponent("modal-footer"),
  Header: ModalHeader,
  Title: createBsComponent("modal-title", "div", "h4"),
});
