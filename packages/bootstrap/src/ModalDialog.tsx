import {omit} from "solid-js";
import type {JSX} from "@solidjs/web";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, LiteralUnion} from "./types.js";

export interface ModalDialogProps
  extends BsProps, Omit<JSX.HTMLAttributes<HTMLDivElement>, "class"> {
  size?: LiteralUnion<"sm" | "lg" | "xl">;
  /** `true`, or the breakpoint below which the modal fills the screen. */
  fullscreen?: true | LiteralUnion<"sm-down" | "md-down" | "lg-down" | "xl-down" | "xxl-down">;
  /** Centre vertically. */
  centered?: boolean;
  /** Scroll the body instead of the whole modal. */
  scrollable?: boolean;
  contentClass?: JSX.ClassValue;
}

export function ModalDialog(props: ModalDialogProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "modal");
  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "size",
    "fullscreen",
    "centered",
    "scrollable",
    "contentClass",
    "children",
  );

  return (
    <div
      {...rest}
      class={[
        `${prefix()}-dialog`,
        props.class,
        props.size && `${prefix()}-${props.size}`,
        {
          [`${prefix()}-dialog-centered`]: !!props.centered,
          [`${prefix()}-dialog-scrollable`]: !!props.scrollable,
        },
        props.fullscreen &&
          `${prefix()}-fullscreen${props.fullscreen === true ? "" : `-${props.fullscreen}`}`,
      ]}
    >
      <div class={[`${prefix()}-content`, props.contentClass]}>{props.children}</div>
    </div>
  );
}
