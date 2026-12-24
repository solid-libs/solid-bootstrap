import {flush, omit, useContext} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {createBsComponent} from "./internal/createBsComponent.jsx";
import {createControllable} from "./internal/createControllable.js";
import {callHandler} from "./internal/events.js";
import {
  EVENT_KEY_ATTRIBUTE,
  NavContext,
  SelectableContext,
  TabContext,
  toEventKey,
} from "./NavContext.js";
import {NavLink} from "./NavLink.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, EventKey, LiteralUnion, PolymorphicProps, SelectCallback} from "./types.js";

export interface NavOwnProps extends BsProps {
  variant?: LiteralUnion<"tabs" | "pills" | "underline">;
  /** The `eventKey` (or `href`) of the active link. */
  activeKey?: EventKey;
  defaultActiveKey?: EventKey;
  onSelect?: SelectCallback;
  /** Fill the available width. */
  fill?: boolean;
  /** Fill the available width with equal items. */
  justify?: boolean;
  role?: JSX.HTMLAttributes<HTMLElement>["role"];
  onKeyDown?: JSX.EventHandlerUnion<HTMLElement, KeyboardEvent>;
}

export type NavProps<T extends ValidComponent = "div"> = PolymorphicProps<T, NavOwnProps>;

const STEPS: Record<string, number> = {ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1};

function NavRoot<T extends ValidComponent = "div">(props: NavProps<T>) {
  const own = props as NavProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "nav");
  const tabs = useContext(TabContext);
  const parentSelect = useContext(SelectableContext);
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const [activeKey, setActiveKey] = createControllable<EventKey | undefined, [Event]>(
    () => own.activeKey,
    () => own.defaultActiveKey,
    () => (key, event) => own.onSelect?.(String(key), event),
  );
  const role = () => own.role ?? (tabs ? "tablist" : undefined);

  const select: SelectCallback = (key, event) => {
    setActiveKey(key, event);
    parentSelect?.(key, event);
  };

  const onKeyDown = (event: Parameters<JSX.EventHandler<HTMLElement, KeyboardEvent>>[0]) => {
    callHandler(own.onKeyDown, event);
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

  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "variant",
    "activeKey",
    "defaultActiveKey",
    "onSelect",
    "fill",
    "justify",
  );

  return (
    <SelectableContext value={select}>
      <NavContext value={context}>
        <Tag
          {...rest}
          role={role()}
          onKeyDown={onKeyDown}
          class={[
            own.class,
            prefix(),
            own.variant && `${prefix()}-${own.variant}`,
            {[`${prefix()}-fill`]: !!own.fill, [`${prefix()}-justified`]: !!own.justify},
          ]}
        />
      </NavContext>
    </SelectableContext>
  );
}

export const NavItem = createBsComponent("nav-item");

export const Nav = Object.assign(NavRoot, {Item: NavItem, Link: NavLink});
