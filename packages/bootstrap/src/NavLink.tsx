import {omit} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {createNavItem, type NavItemProps} from "./internal/createNav.js";
import {createPressable, isTrivialHref, PRESSABLE_KEYS} from "./internal/createPressable.js";
import {callHandler} from "./internal/events.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, PolymorphicProps} from "./types.js";

export interface NavLinkOwnProps extends BsProps, NavItemProps {
  disabled?: boolean;
  tabindex?: number | string;
  type?: string;
  onKeyDown?: JSX.EventHandlerUnion<HTMLElement, KeyboardEvent>;
}

export type NavLinkProps<T extends ValidComponent = "a"> = PolymorphicProps<T, NavLinkOwnProps>;

export function NavLink<T extends ValidComponent = "a">(props: NavLinkProps<T>) {
  const own = props as NavLinkProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "nav-link");
  const tag = () => own.as ?? "a";
  const Tag = dynamic<ValidComponent>(tag);
  const item = createNavItem(own);

  const pressable = createPressable(
    {
      get disabled() {
        return own.disabled;
      },
      get href() {
        return own.href;
      },
      get type() {
        return own.type;
      },
      get role() {
        return item.role();
      },
      get tabindex() {
        return item.isTab() && !item.isActive() ? -1 : own.tabindex;
      },
      onClick: item.onClick,
      onKeyDown: (event) => callHandler(own.onKeyDown, event),
    },
    tag,
  );
  // A link that goes somewhere is a link, not a button.
  const isLink = () => tag() === "a" && !isTrivialHref(own.href);

  const rest = omit(own, "as", "bsPrefix", "class", "active", "eventKey", ...PRESSABLE_KEYS);

  return (
    <Tag
      {...rest}
      {...pressable}
      {...item.attrs}
      role={isLink() ? item.role() : pressable.role}
      class={[own.class, prefix(), {active: item.isActive(), disabled: !!own.disabled}]}
    />
  );
}
