import {omit, useContext} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {createPressable, isTrivialHref, PRESSABLE_KEYS} from "./internal/createPressable.js";
import {callHandler} from "./internal/events.js";
import {
  EVENT_KEY_ATTRIBUTE,
  NavContext,
  SelectableContext,
  TabContext,
  toEventKey,
} from "./NavContext.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, EventKey, PolymorphicProps} from "./types.js";

export interface NavLinkOwnProps extends BsProps {
  /** Overrides whether the surrounding Nav considers this link active. */
  active?: boolean;
  disabled?: boolean;
  /** Identifies this link to the Nav. Defaults to `href`. */
  eventKey?: EventKey;
  href?: string;
  id?: string;
  role?: JSX.HTMLAttributes<HTMLElement>["role"];
  tabindex?: number | string;
  type?: string;
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
  onKeyDown?: JSX.EventHandlerUnion<HTMLElement, KeyboardEvent>;
}

export type NavLinkProps<T extends ValidComponent = "a"> = PolymorphicProps<T, NavLinkOwnProps>;

export function NavLink<T extends ValidComponent = "a">(props: NavLinkProps<T>) {
  const own = props as NavLinkProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "nav-link");
  const nav = useContext(NavContext);
  const tabs = useContext(TabContext);
  const select = useContext(SelectableContext);
  const tag = () => own.as ?? "a";
  const Tag = dynamic<ValidComponent>(tag);

  const key = () => toEventKey(own.eventKey, own.href);
  const isActive = () => own.active ?? (nav != null && key() != null && nav.activeKey === key());
  const role = () => own.role ?? (nav?.role === "tablist" ? "tab" : undefined);
  const isTab = () => role() === "tab";
  const paneId = () => {
    const eventKey = key();
    // A pane that has not been mounted yet cannot be referred to.
    const paneExists = isActive() || !(tabs?.mountOnEnter || tabs?.unmountOnExit);
    return tabs && eventKey != null && paneExists ? tabs.paneId(eventKey) : undefined;
  };
  const tabId = () => {
    const eventKey = key();
    return tabs && eventKey != null ? tabs.tabId(eventKey) : undefined;
  };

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
        return role();
      },
      get tabindex() {
        return isTab() && !isActive() ? -1 : own.tabindex;
      },
      onClick: (event) => {
        callHandler(own.onClick, event);
        const eventKey = key();
        if (eventKey != null && !event.cancelBubble) select?.(eventKey, event);
      },
      onKeyDown: (event) => callHandler(own.onKeyDown, event),
    },
    tag,
  );
  // A link that goes somewhere is a link, not a button.
  const isLink = () => tag() === "a" && !isTrivialHref(own.href);

  const rest = omit(own, "as", "bsPrefix", "class", "active", "eventKey", "id", ...PRESSABLE_KEYS);

  return (
    <Tag
      {...rest}
      {...pressable}
      {...{[EVENT_KEY_ATTRIBUTE]: key() ?? undefined}}
      id={tabId() ?? own.id}
      role={isLink() ? role() : pressable.role}
      aria-controls={paneId()}
      aria-selected={isTab() ? (isActive() ? "true" : "false") : undefined}
      class={[own.class, prefix(), {active: isActive(), disabled: !!own.disabled}]}
    />
  );
}
