import {omit} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import type {Breakpoint} from "./internal/breakpoints.js";
import {
  createNav,
  createNavItem,
  NAV_SELECTION_KEYS,
  type NavItemProps,
  type NavSelectionProps,
} from "./internal/createNav.js";
import {NavContext, SelectableContext} from "./NavContext.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, LiteralUnion, PolymorphicProps, Variant} from "./types.js";

export interface ListGroupItemOwnProps extends BsProps, NavItemProps {
  /** Renders a `<button>`, or an `<a>` if there is an `href`, with hover styles. */
  action?: boolean;
  disabled?: boolean;
  variant?: Variant;
  tabindex?: number | string;
}

export type ListGroupItemProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  ListGroupItemOwnProps
>;

export function ListGroupItem<T extends ValidComponent = "div">(props: ListGroupItemProps<T>) {
  const own = props as ListGroupItemProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "list-group-item");
  const tag = () => own.as ?? (own.action ? (own.href ? "a" : "button") : "div");
  const Tag = dynamic<ValidComponent>(tag);
  const item = createNavItem(own);

  const onClick = (event: Parameters<JSX.EventHandler<HTMLElement, MouseEvent>>[0]) => {
    if (own.disabled) {
      event.preventDefault();
      event.stopPropagation();
    } else item.onClick(event);
  };
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "action",
    "active",
    "disabled",
    "eventKey",
    "variant",
  );

  return (
    <Tag
      // Without this, a button in a form would submit it.
      type={tag() === "button" ? "button" : undefined}
      {...rest}
      {...item.attrs}
      role={item.role()}
      tabindex={
        own.tabindex ?? (own.disabled || (item.isTab() && !item.isActive()) ? -1 : undefined)
      }
      aria-disabled={own.disabled ? "true" : undefined}
      onClick={onClick}
      class={[
        own.class,
        prefix(),
        {active: item.isActive(), disabled: !!own.disabled},
        own.variant && `${prefix()}-${own.variant}`,
        own.action && `${prefix()}-action`,
      ]}
    />
  );
}

export interface ListGroupOwnProps extends BsProps, NavSelectionProps {
  /** `flush` removes the outer borders. It has no effect together with `horizontal`. */
  variant?: LiteralUnion<"flush">;
  /** Side by side always, or from a breakpoint up. */
  horizontal?: boolean | LiteralUnion<Exclude<Breakpoint, "xs">>;
  numbered?: boolean;
}

export type ListGroupProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  ListGroupOwnProps
>;

function ListGroupRoot<T extends ValidComponent = "div">(props: ListGroupProps<T>) {
  const own = props as ListGroupProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "list-group");
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const nav = createNav(own);
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "variant",
    "horizontal",
    "numbered",
    ...NAV_SELECTION_KEYS,
  );

  return (
    <SelectableContext value={nav.select}>
      <NavContext value={nav.context}>
        <Tag
          {...rest}
          role={nav.role()}
          onKeyDown={nav.onKeyDown}
          class={[
            own.class,
            prefix(),
            own.variant && `${prefix()}-${own.variant}`,
            own.horizontal &&
              `${prefix()}-horizontal${own.horizontal === true ? "" : `-${own.horizontal}`}`,
            own.numbered && `${prefix()}-numbered`,
          ]}
        />
      </NavContext>
    </SelectableContext>
  );
}

export const ListGroup = Object.assign(ListGroupRoot, {Item: ListGroupItem});
