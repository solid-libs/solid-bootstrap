import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  flush,
  omit,
  Show,
  useContext,
} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {Anchor} from "./Anchor.jsx";
import {Button, type ButtonOwnProps} from "./Button.jsx";
import {DropdownContext, type DropdownToggleSource} from "./DropdownContext.js";
import {InputGroupContext} from "./InputGroup.jsx";
import {createBsComponent, createStyledComponent} from "./internal/createBsComponent.jsx";
import {createControllable} from "./internal/createControllable.js";
import {createFloating, type FloatingConfig} from "./internal/createFloating.js";
import {createLatest} from "./internal/createLatest.js";
import {createRootClose, type RootCloseEvent} from "./internal/createRootClose.js";
import {
  alignClasses,
  dropdownPlacement,
  type AlignType,
  type DropDirection,
} from "./internal/dropdownPlacement.js";
import {callHandler} from "./internal/events.js";
import {mergeStyles} from "./internal/styles.js";
import {NavbarContext} from "./NavbarContext.js";
import {EVENT_KEY_ATTRIBUTE, NavContext, SelectableContext, toEventKey} from "./NavContext.js";
import {useBootstrapPrefix, useIsRTL} from "./ThemeProvider.jsx";
import type {BsProps, EventKey, LiteralUnion, PolymorphicProps, SelectCallback} from "./types.js";

type HandlerEvent<E extends Event> = Parameters<JSX.EventHandler<HTMLElement, E>>[0];

const ITEMS = ".dropdown-item:not(.disabled, :disabled)";

const DROP_CLASSES: Record<DropDirection, string> = {
  down: "dropdown",
  "down-centered": "dropdown-center",
  up: "dropup",
  "up-centered": "dropup-center dropup",
  end: "dropend",
  start: "dropstart",
};

export interface DropdownToggleMetadata {
  source: DropdownToggleSource;
  originalEvent: Event;
}

export interface DropdownOwnProps extends BsProps {
  /** Which way the menu opens. Defaults to `down`. */
  drop?: DropDirection;
  /** Which edges of the toggle and the menu line up. Defaults to `start`. */
  align?: AlignType;
  show?: boolean;
  defaultShow?: boolean;
  onToggle?: (show: boolean, meta: DropdownToggleMetadata) => void;
  /** Called with the `eventKey` (or `href`) of a chosen item. */
  onSelect?: SelectCallback;
  /**
   * What closes the menu, besides the toggle: `true` for anything, `inside` for choosing an item,
   * `outside` for a click elsewhere or Escape. Defaults to true.
   */
  autoClose?: boolean | "inside" | "outside";
  /**
   * Focus the first item when the menu opens: always, never, or only if it was opened with an arrow
   * key. Defaults to `keyboard` for a menu with `role="menu"`, and to false otherwise.
   */
  focusFirstItemOnShow?: boolean | "keyboard";
}
export type DropdownProps<T extends ValidComponent = "div"> = PolymorphicProps<T, DropdownOwnProps>;

function DropdownRoot<T extends ValidComponent = "div">(props: DropdownProps<T>) {
  const own = props as DropdownProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "dropdown");
  const inInputGroup = useContext(InputGroupContext);
  const parentSelect = useContext(SelectableContext);
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const [toggleNode, setToggleNode] = createSignal<HTMLElement>();
  const [menuNode, setMenuNode] = createSignal<HTMLElement>();
  const [toggleId, setToggleId] = createSignal<string>();
  const [menuRole, setMenuRole] = createSignal<string>();
  const [show, setShow] = createControllable<boolean, [DropdownToggleMetadata]>(
    () => own.show,
    () => own.defaultShow ?? false,
    () => own.onToggle,
  );
  let openedBy: DropdownToggleSource | undefined;

  const mayClose = (source: DropdownToggleSource) => {
    const autoClose = own.autoClose ?? true;
    if (source === "click" || autoClose === true) return true;
    if (autoClose === "inside") return source !== "rootClose";
    if (autoClose === "outside") return source !== "select";
    return false;
  };

  const focusedIn = (menu: HTMLElement | undefined) => {
    const {activeElement} = document;
    return activeElement instanceof HTMLElement && menu?.contains(activeElement)
      ? activeElement
      : undefined;
  };

  const toggle = (next: boolean, event: Event, source: DropdownToggleSource) => {
    if (next === show() || (!next && !mayClose(source))) return;
    openedBy = next ? source : undefined;
    // Do this first, so that a modal opened by an item can return focus to the toggle later.
    const focused = next ? undefined : focusedIn(menuNode());
    if (focused) toggleNode()?.focus();
    setShow(next, {source, originalEvent: event});
    if (!focused) return;
    flush();
    // A controlled parent may have kept it open.
    if (show()) focused.focus();
  };

  const select = (eventKey: string | null, event: Event) => {
    if (eventKey !== null) own.onSelect?.(eventKey, event);
    toggle(false, event, "select");
    if (eventKey !== null) parentSelect?.(eventKey, event);
  };

  const moveFocus = (menu: HTMLElement | undefined, step: 1 | -1) => {
    const items = [...(menu?.querySelectorAll<HTMLElement>(ITEMS) ?? [])];
    const index = items.indexOf(document.activeElement as HTMLElement) + step;
    items[Math.min(Math.max(index, 0), items.length - 1)]?.focus();
  };

  const onKeyDown = (event: HandlerEvent<KeyboardEvent>) => {
    if (event.defaultPrevented) return;
    const {key} = event;
    // Leave text fields in the menu alone.
    if (key !== "Tab" && event.target.matches("input, textarea, select")) return;
    if (key === "ArrowDown") {
      event.preventDefault();
      if (show()) moveFocus(menuNode(), 1);
      else toggle(true, event, "keydown");
    } else if (key === "ArrowUp" && show()) {
      event.preventDefault();
      moveFocus(menuNode(), -1);
    } else if (key === "Tab" && show()) {
      // Close if this Tab moves focus out of the menu.
      setTimeout(() => {
        if (!focusedIn(menuNode())) toggle(false, event, "keydown");
      });
    }
  };

  // For a menu that the parent closes while it has focus.
  createEffect(
    () => [show(), toggleNode(), menuNode()] as const,
    ([isOpen, node, menu]) => {
      if (!isOpen && focusedIn(menu)) node?.focus();
    },
  );

  const focusFirst = createLatest(
    () => own.focusFirstItemOnShow ?? (menuRole() === "menu" ? "keyboard" : false),
  );
  const context = {
    get show() {
      return show();
    },
    get drop() {
      return own.drop ?? "down";
    },
    get align() {
      return own.align;
    },
    get rootClose() {
      return mayClose("rootClose");
    },
    get toggleNode() {
      return toggleNode();
    },
    get toggleId() {
      return toggleId();
    },
    get menuRole() {
      return menuRole();
    },
    setToggleNode,
    setToggleId,
    setMenuNode,
    setMenuRole,
    onReady: (menu: HTMLElement) => {
      const when = focusFirst();
      if (when === true || (when === "keyboard" && openedBy === "keydown")) moveFocus(menu, 1);
    },
    toggle,
    select,
    onKeyDown,
  };
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "drop",
    "align",
    "show",
    "defaultShow",
    "onToggle",
    "onSelect",
    "autoClose",
    "focusFirstItemOnShow",
  );
  const directionClass = () => {
    const drop = own.drop ?? "down";
    return drop === "down" ? prefix() : DROP_CLASSES[drop];
  };

  return (
    <SelectableContext value={select}>
      <DropdownContext value={context}>
        {inInputGroup ? (
          own.children
        ) : (
          <Tag {...rest} class={[own.class, directionClass(), {show: show()}]} />
        )}
      </DropdownContext>
    </SelectableContext>
  );
}

export interface DropdownToggleOwnProps extends BsProps, Omit<ButtonOwnProps, "bsPrefix"> {
  id?: string;
  /** Narrower, for use next to another button. */
  split?: boolean;
  /** The `bsPrefix` of the component given as `as`. */
  childBsPrefix?: string;
  ref?: JSX.Ref<HTMLElement>;
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
  onKeyDown?: JSX.EventHandlerUnion<HTMLElement, KeyboardEvent>;
}
export type DropdownToggleProps<T extends ValidComponent = "button"> = PolymorphicProps<
  T,
  DropdownToggleOwnProps
>;

export function DropdownToggle<T extends ValidComponent = "button">(props: DropdownToggleProps<T>) {
  const own = props as DropdownToggleProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "dropdown-toggle");
  const dropdown = useContext(DropdownContext);
  const uniqueId = createUniqueId();
  const id = () => own.id ?? uniqueId;
  const Tag = dynamic<ValidComponent>(() => own.as ?? Button);
  // The menu is labelled by the toggle.
  createEffect(
    () => id(),
    (value) => {
      dropdown?.setToggleId(value);
    },
  );
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "id",
    "ref",
    "split",
    "childBsPrefix",
    "onClick",
    "onKeyDown",
  );

  return (
    <Tag
      {...rest}
      bsPrefix={own.childBsPrefix}
      ref={[(node: HTMLElement) => dropdown?.setToggleNode(node), own.ref]}
      id={id()}
      aria-expanded={dropdown?.show ? "true" : "false"}
      aria-haspopup={dropdown?.menuRole === "menu" ? "true" : undefined}
      onClick={(event: HandlerEvent<MouseEvent>) => {
        callHandler(own.onClick, event);
        dropdown?.toggle(!dropdown.show, event, "click");
      }}
      onKeyDown={(event: HandlerEvent<KeyboardEvent>) => {
        callHandler(own.onKeyDown, event);
        dropdown?.onKeyDown(event);
      }}
      class={[own.class, prefix(), {[`${prefix()}-split`]: !!own.split, show: !!dropdown?.show}]}
    />
  );
}

export interface DropdownMenuOwnProps extends BsProps {
  /** Overrides the `align` of the Dropdown. */
  align?: AlignType;
  /** Open the other way if there is no room. Defaults to true. */
  flip?: boolean;
  /** For a menu outside a Dropdown. */
  show?: boolean;
  /** Render the menu before it is first opened. */
  renderOnMount?: boolean;
  rootCloseEvent?: RootCloseEvent;
  variant?: LiteralUnion<"dark">;
  /** More options for Floating UI's `computePosition`. */
  floatingConfig?: FloatingConfig;
  style?: JSX.CSSProperties | string;
  role?: JSX.HTMLAttributes<HTMLElement>["role"];
  ref?: JSX.Ref<HTMLElement>;
  onKeyDown?: JSX.EventHandlerUnion<HTMLElement, KeyboardEvent>;
}
export type DropdownMenuProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  DropdownMenuOwnProps
>;

export function DropdownMenu<T extends ValidComponent = "div">(props: DropdownMenuProps<T>) {
  const own = props as DropdownMenuProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "dropdown-menu");
  const dropdown = useContext(DropdownContext);
  const inNavbar = useContext(NavbarContext) !== null;
  const inInputGroup = useContext(InputGroupContext);
  const isRTL = useIsRTL();
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const [node, setNode] = createSignal<HTMLElement>();

  const show = () => own.show ?? dropdown?.show ?? false;
  const [everShown, setEverShown] = createSignal(false);
  createEffect(
    () => show(),
    (isOpen) => {
      if (isOpen) setEverShown(true);
    },
  );
  const align = () => own.align ?? dropdown?.align;
  // Bootstrap's CSS places the menu in these cases.
  const isStatic = () => !dropdown || inNavbar || typeof align() === "object";

  const floating = createFloating({
    target: () => dropdown?.toggleNode,
    node: () => (show() && !isStatic() ? node() : undefined),
    arrow: () => undefined,
    placement: () =>
      dropdownPlacement(dropdown?.drop ?? "down", align() === "end" ? "end" : "start", isRTL()),
    offset: () => [0, 2],
    flip: () => own.flip ?? true,
    padding: () => 0,
    config: () => own.floatingConfig,
  });

  createRootClose({
    node,
    trigger: () => dropdown?.toggleNode,
    enabled: () => !!dropdown?.rootClose && show(),
    event: () => own.rootCloseEvent ?? "click",
    onClose: (event) => dropdown?.toggle(false, event, "rootClose"),
  });

  createEffect(
    () => own.role,
    (role) => {
      dropdown?.setMenuRole(role || undefined);
    },
  );
  // A memo, because an effect runs again even when it computes the same value.
  const readyMenu = createMemo(() =>
    show() && (isStatic() || floating.measured()) ? node() : undefined,
  );
  createEffect(
    () => readyMenu(),
    (menu) => {
      if (menu) dropdown?.onReady(menu);
    },
  );

  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "align",
    "flip",
    "show",
    "renderOnMount",
    "rootCloseEvent",
    "variant",
    "floatingConfig",
    "style",
    "ref",
    "onKeyDown",
    "aria-labelledby",
  );

  return (
    <Show when={show() || everShown() || own.renderOnMount || inInputGroup}>
      <Tag
        {...rest}
        ref={[setNode, (element: HTMLElement) => dropdown?.setMenuNode(element), own.ref]}
        aria-labelledby={(own["aria-labelledby"] as string | undefined) ?? dropdown?.toggleId}
        data-bs-popper={dropdown && isStatic() ? "static" : undefined}
        style={isStatic() ? own.style : mergeStyles(own.style, floating.style())}
        onKeyDown={(event: HandlerEvent<KeyboardEvent>) => {
          callHandler(own.onKeyDown, event);
          dropdown?.onKeyDown(event);
        }}
        class={[
          own.class,
          prefix(),
          {show: show()},
          alignClasses(align(), prefix()),
          own.variant && `${prefix()}-${own.variant}`,
        ]}
      />
    </Show>
  );
}

export interface DropdownItemOwnProps extends BsProps {
  /** Overrides whether a surrounding Nav considers this item active. */
  active?: boolean;
  disabled?: boolean;
  /** Passed to `onSelect`. Defaults to `href`. */
  eventKey?: EventKey;
  href?: string;
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
}
export type DropdownItemProps<T extends ValidComponent = "a"> = PolymorphicProps<
  T,
  DropdownItemOwnProps
>;

export function DropdownItem<T extends ValidComponent = "a">(props: DropdownItemProps<T>) {
  const own = props as DropdownItemProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "dropdown-item");
  const dropdown = useContext(DropdownContext);
  const nav = useContext(NavContext);
  const parentSelect = useContext(SelectableContext);
  const Tag = dynamic<ValidComponent>(() => own.as ?? Anchor);

  const key = () => toEventKey(own.eventKey, own.href);
  const isActive = () => own.active ?? (nav !== null && key() !== null && nav.activeKey === key());
  const rest = omit(own, "as", "bsPrefix", "class", "active", "eventKey", "onClick");

  return (
    <Tag
      {...rest}
      {...{[EVENT_KEY_ATTRIBUTE]: key() ?? undefined}}
      aria-current={isActive() ? "true" : undefined}
      onClick={(event: HandlerEvent<MouseEvent>) => {
        if (own.disabled) return;
        callHandler(own.onClick, event);
        if (event.cancelBubble) return;
        const eventKey = key();
        if (dropdown) dropdown.select(eventKey, event);
        else if (eventKey !== null) parentSelect?.(eventKey, event);
      }}
      class={[own.class, prefix(), {active: isActive(), disabled: !!own.disabled}]}
    />
  );
}

export const DropdownItemText = createBsComponent("dropdown-item-text", "span");
export const DropdownDivider = createStyledComponent<object, "hr">({
  as: "hr",
  prefix: "dropdown-divider",
  role: "separator",
});
export const DropdownHeader = createStyledComponent<object, "div">({
  as: "div",
  prefix: "dropdown-header",
  role: "heading",
});

export const Dropdown = Object.assign(DropdownRoot, {
  Divider: DropdownDivider,
  Header: DropdownHeader,
  Item: DropdownItem,
  ItemText: DropdownItemText,
  Menu: DropdownMenu,
  Toggle: DropdownToggle,
});
