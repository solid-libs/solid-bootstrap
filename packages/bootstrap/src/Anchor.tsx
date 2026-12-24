import {omit} from "solid-js";
import type {JSX} from "@solidjs/web";
import {
  createPressable,
  isTrivialHref,
  PRESSABLE_KEYS,
  type PressableProps,
} from "./internal/createPressable.js";
import {callHandler} from "./internal/events.js";

export interface AnchorProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  ref?: JSX.Ref<HTMLAnchorElement>;
  href?: string;
  disabled?: boolean;
}

/** An `<a>` that behaves as a button when its `href` is missing or `#`. */
export function Anchor(props: AnchorProps) {
  const own = props as PressableProps;
  const pressable = createPressable(own, () => "a");
  const actsAsButton = () => isTrivialHref(own.href) || own.role === "button" || own.disabled;
  const rest = omit(props, ...PRESSABLE_KEYS);

  return (
    <a
      {...rest}
      {...pressable}
      role={actsAsButton() ? pressable.role : own.role}
      tabindex={actsAsButton() ? pressable.tabindex : own.tabindex}
      onKeyDown={(event) => {
        if (actsAsButton()) pressable.onKeyDown(event);
        else callHandler(own.onKeyDown, event);
      }}
    />
  );
}
