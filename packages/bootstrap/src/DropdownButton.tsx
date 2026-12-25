import {omit} from "solid-js";
import type {JSX, ValidComponent} from "@solidjs/web";
import {Button} from "./Button.jsx";
import {ButtonGroup} from "./ButtonGroup.jsx";
import {
  Dropdown,
  DropdownDivider,
  DropdownHeader,
  DropdownItem,
  DropdownItemText,
  type DropdownMenuOwnProps,
  type DropdownProps,
} from "./Dropdown.jsx";
import {NavLink} from "./NavLink.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {ButtonVariant, Element} from "./types.js";

interface CommonProps {
  as?: ValidComponent;
  /** The toggle's id. Generated if you do not give one. */
  id?: string;
  /** The toggle's content. */
  title: Element;
  disabled?: boolean;
  menuRole?: DropdownMenuOwnProps["role"];
  menuVariant?: DropdownMenuOwnProps["variant"];
  renderMenuOnMount?: boolean;
  rootCloseEvent?: DropdownMenuOwnProps["rootCloseEvent"];
  /** Open the other way if there is no room. Defaults to true. */
  flip?: boolean;
}
type With<P> = P & Omit<DropdownProps, keyof P>;

const COMMON_KEYS = [
  "id",
  "title",
  "disabled",
  "menuRole",
  "menuVariant",
  "renderMenuOnMount",
  "rootCloseEvent",
  "flip",
  "bsPrefix",
  "children",
] as const;

function Menu(props: {of: CommonProps & {children?: Element}}) {
  return (
    <Dropdown.Menu
      role={props.of.menuRole}
      renderOnMount={props.of.renderMenuOnMount}
      rootCloseEvent={props.of.rootCloseEvent}
      variant={props.of.menuVariant}
      flip={props.of.flip}
    >
      {props.of.children}
    </Dropdown.Menu>
  );
}

export interface DropdownButtonOwnProps extends CommonProps {
  href?: string;
  size?: "sm" | "lg";
  variant?: ButtonVariant;
}
export type DropdownButtonProps = With<DropdownButtonOwnProps>;

/** A Dropdown whose toggle is a Button. `bsPrefix` is the button's. */
export function DropdownButton(props: DropdownButtonProps) {
  const rest = omit(props, ...COMMON_KEYS, "href", "size", "variant");
  return (
    <Dropdown {...rest}>
      <Dropdown.Toggle
        id={props.id}
        href={props.href}
        size={props.size}
        variant={props.variant}
        disabled={props.disabled}
        childBsPrefix={props.bsPrefix}
      >
        {props.title}
      </Dropdown.Toggle>
      <Menu of={props} />
    </Dropdown>
  );
}

export interface SplitButtonOwnProps extends DropdownButtonOwnProps {
  target?: string;
  type?: "button" | "submit" | "reset";
  /** For screen readers. Defaults to `Toggle dropdown`. */
  toggleLabel?: string;
  /** Called for the main button, not the toggle. */
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
}
export type SplitButtonProps = With<SplitButtonOwnProps>;

/** A Button with a separate toggle beside it. `bsPrefix` is the button's. */
export function SplitButton(props: SplitButtonProps) {
  const rest = omit(
    props,
    ...COMMON_KEYS,
    "href",
    "size",
    "variant",
    "target",
    "type",
    "toggleLabel",
    "onClick",
  );
  return (
    <Dropdown {...rest} as={ButtonGroup}>
      <Button
        {...{target: props.target}}
        href={props.href}
        type={props.type}
        size={props.size}
        variant={props.variant}
        disabled={props.disabled}
        bsPrefix={props.bsPrefix}
        onClick={props.onClick as never}
      >
        {props.title}
      </Button>
      <Dropdown.Toggle
        split
        id={props.id}
        size={props.size}
        variant={props.variant}
        disabled={props.disabled}
        childBsPrefix={props.bsPrefix}
      >
        <span class="visually-hidden">{props.toggleLabel ?? "Toggle dropdown"}</span>
      </Dropdown.Toggle>
      <Menu of={props} />
    </Dropdown>
  );
}

export interface NavDropdownOwnProps extends CommonProps {
  /** Shows the toggle as the current page. */
  active?: boolean;
  tabindex?: number | string;
}
export type NavDropdownProps = With<NavDropdownOwnProps>;

function NavDropdownRoot(props: NavDropdownProps) {
  const itemPrefix = useBootstrapPrefix(() => undefined, "nav-item");
  const rest = omit(props, ...COMMON_KEYS, "as", "class", "active", "tabindex");
  return (
    <Dropdown {...rest} as={props.as} class={[props.class, itemPrefix()]}>
      <Dropdown.Toggle
        as={NavLink}
        id={props.id}
        active={props.active}
        tabindex={props.tabindex}
        disabled={props.disabled}
        childBsPrefix={props.bsPrefix}
      >
        {props.title}
      </Dropdown.Toggle>
      <Menu of={props} />
    </Dropdown>
  );
}

/** A Dropdown for a Nav. `bsPrefix` is the link's. */
export const NavDropdown = Object.assign(NavDropdownRoot, {
  Divider: DropdownDivider,
  Header: DropdownHeader,
  Item: DropdownItem,
  ItemText: DropdownItemText,
});
