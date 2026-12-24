import type {JSX, ValidComponent} from "@solidjs/web";
import {callHandler} from "./events.js";

export interface PressableProps {
  disabled?: boolean;
  href?: string;
  role?: JSX.HTMLAttributes<HTMLElement>["role"];
  tabindex?: number | string;
  type?: string;
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
  onKeyDown?: JSX.EventHandlerUnion<HTMLElement, KeyboardEvent>;
}

export const isTrivialHref = (href: string | undefined) => !href || href.trim() === "#";

/**
 * Props that make any element act as a button: a real `<button>` gets `type="button"`, and other
 * elements get the role, focus, Space key and disabled handling a button has. Components are left
 * alone, because only they know what they render.
 */
export function createPressable(props: PressableProps, tag: () => ValidComponent) {
  const isNative = () => tag() === "button";
  const isElement = () => typeof tag() === "string" && !isNative();
  const isDeadLink = () => tag() === "a" && isTrivialHref(props.href);

  return {
    get type() {
      return isNative() ? (props.type ?? "button") : props.type;
    },
    get disabled() {
      return isElement() ? undefined : props.disabled;
    },
    get role() {
      return isElement() ? (props.role ?? "button") : props.role;
    },
    get tabindex() {
      if (!isElement()) return props.tabindex;
      return props.disabled ? undefined : (props.tabindex ?? 0);
    },
    get href() {
      if (tag() !== "a") return props.href;
      // A link needs an href for Enter to activate it, and must not have one when disabled.
      return props.disabled ? undefined : props.href || "#";
    },
    get "aria-disabled"() {
      return isElement() && props.disabled ? ("true" as const) : undefined;
    },
    onClick(event: Parameters<JSX.EventHandler<HTMLElement, MouseEvent>>[0]) {
      if (isElement() && (props.disabled || isDeadLink())) event.preventDefault();
      if (props.disabled) event.stopPropagation();
      else callHandler(props.onClick, event);
    },
    onKeyDown(event: Parameters<JSX.EventHandler<HTMLElement, KeyboardEvent>>[0]) {
      callHandler(props.onKeyDown, event);
      if (isElement() && event.key === " " && event.target === event.currentTarget) {
        event.preventDefault();
        event.currentTarget.click();
      }
    },
  };
}

export const PRESSABLE_KEYS = [
  "type",
  "disabled",
  "role",
  "tabindex",
  "href",
  "onClick",
  "onKeyDown",
] as const;
