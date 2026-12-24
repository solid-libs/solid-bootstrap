import {omit, Show, useContext} from "solid-js";
import type {JSX} from "@solidjs/web";
import {CloseButton, type CloseButtonVariant} from "./CloseButton.jsx";
import {ModalContext} from "./ModalContext.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps} from "./types.js";

export interface ModalHeaderProps
  extends BsProps, Omit<JSX.HTMLAttributes<HTMLDivElement>, "class"> {
  /** Shows a button that closes the surrounding modal. */
  closeButton?: boolean;
  closeLabel?: string;
  closeVariant?: CloseButtonVariant;
  /** Called when the close button is clicked, after the modal's own `onHide`. */
  onHide?: () => void;
}

export function ModalHeader(props: ModalHeaderProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "modal-header");
  const modal = useContext(ModalContext);
  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "closeButton",
    "closeLabel",
    "closeVariant",
    "onHide",
    "children",
  );

  return (
    <div {...rest} class={[props.class, prefix()]}>
      {props.children}
      <Show when={props.closeButton}>
        <CloseButton
          aria-label={props.closeLabel}
          variant={props.closeVariant}
          onClick={() => {
            modal?.hide();
            props.onHide?.();
          }}
        />
      </Show>
    </div>
  );
}
