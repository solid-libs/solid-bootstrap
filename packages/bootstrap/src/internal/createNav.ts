import {flush, useContext} from "solid-js";
import type {JSX} from "@solidjs/web";
import {
  EVENT_KEY_ATTRIBUTE,
  NavContext,
  SelectableContext,
  TabContext,
  toEventKey,
} from "../NavContext.js";
import type {EventKey, SelectCallback} from "../types.js";
import {createControllable} from "./createControllable.js";
import {callHandler} from "./events.js";

type Role = JSX.HTMLAttributes<HTMLElement>["role"];

export interface NavSelectionProps {
  /** The `eventKey` (or `href`) of the active item. */
  activeKey?: EventKey;
  defaultActiveKey?: EventKey;
  onSelect?: SelectCallback;
  role?: Role;
  onKeyDown?: JSX.EventHandlerUnion<HTMLElement, KeyboardEvent>;
}
export const NAV_SELECTION_KEYS = ["activeKey", "defaultActiveKey", "onSelect"] as const;

const STEPS: Record<string, number> = {ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1};

/** Selection for a Nav or ListGroup, which becomes a tab list inside a `Tab.Container`. */
export function createNav(props: NavSelectionProps) {
  const tabs = useContext(TabContext);
  const parentSelect = useContext(SelectableContext);
  const [activeKey, setActiveKey] = createControllable<EventKey | undefined, [Event]>(
    () => props.activeKey,
    () => props.defaultActiveKey,
    () => (key, event) => props.onSelect?.(String(key), event),
  );
  const role = () => props.role ?? (tabs ? "tablist" : undefined);

  const select: SelectCallback = (key, event) => {
    setActiveKey(key, event);
    parentSelect?.(key, event);
  };

  const onKeyDown = (event: Parameters<JSX.EventHandler<HTMLElement, KeyboardEvent>>[0]) => {
    callHandler(props.onKeyDown, event);
    const step = STEPS[event.key];
    if (!tabs || event.defaultPrevented || (!step && event.key !== "Home" && event.key !== "End")) {
      return;
    }
    const list = event.currentTarget;
    const items = [
      ...list.querySelectorAll<HTMLElement>(
        `[${EVENT_KEY_ATTRIBUTE}]:not(:disabled, [aria-disabled=true])`,
      ),
    ];
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    const next = step
      ? items.at((index + step) % items.length)
      : items.at(event.key === "Home" ? 0 : -1);
    const key = next?.getAttribute(EVENT_KEY_ATTRIBUTE);
    if (key == null) return;
    event.preventDefault();
    select(key, event);
    // Focus follows the selection, which a controlled parent may have refused.
    flush();
    list.querySelector<HTMLElement>("[aria-selected=true]")?.focus();
  };

  const context = {
    get role() {
      return role();
    },
    get activeKey() {
      return tabs ? tabs.activeKey : toEventKey(activeKey());
    },
  };
  return {context, select, role, onKeyDown};
}

export interface NavItemProps {
  /** Overrides whether the surrounding component considers this item active. */
  active?: boolean;
  /** Identifies this item. Defaults to `href`. */
  eventKey?: EventKey;
  href?: string;
  id?: string;
  role?: Role;
  "aria-controls"?: string;
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
}

/** One selectable item of a `createNav`. `attrs` connects it to its tab pane, if it has one. */
export function createNavItem(props: NavItemProps) {
  const nav = useContext(NavContext);
  const tabs = useContext(TabContext);
  const select = useContext(SelectableContext);

  const key = () => toEventKey(props.eventKey, props.href);
  const isActive = () => props.active ?? (nav != null && key() != null && nav.activeKey === key());
  const role = () => props.role ?? (nav?.role === "tablist" ? "tab" : undefined);
  const isTab = () => role() === "tab";

  const attrs = {
    get [EVENT_KEY_ATTRIBUTE]() {
      return key() ?? undefined;
    },
    get id() {
      const eventKey = key();
      return tabs && eventKey != null ? tabs.tabId(eventKey) : props.id;
    },
    get "aria-controls"() {
      const eventKey = key();
      // A pane that has not been mounted yet cannot be referred to.
      const paneExists = isActive() || !(tabs?.mountOnEnter || tabs?.unmountOnExit);
      return tabs && eventKey != null && paneExists
        ? tabs.paneId(eventKey)
        : props["aria-controls"];
    },
    get "aria-selected"() {
      return isTab() ? (isActive() ? ("true" as const) : ("false" as const)) : undefined;
    },
  };

  const onClick = (event: Parameters<JSX.EventHandler<HTMLElement, MouseEvent>>[0]) => {
    callHandler(props.onClick, event);
    const eventKey = key();
    if (eventKey != null && !event.cancelBubble) select?.(eventKey, event);
  };
  return {attrs, isActive, isTab, role, onClick};
}
