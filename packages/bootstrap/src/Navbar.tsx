import {omit, useContext} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {createBsComponent} from "./internal/createBsComponent.jsx";
import {
  createCollapseComponent,
  type CollapseBoxProps,
} from "./internal/createCollapseComponent.jsx";
import {createControllable} from "./internal/createControllable.js";
import {callHandler} from "./internal/events.js";
import {NavbarContext} from "./NavbarContext.js";
import {SelectableContext} from "./NavContext.js";
import {Offcanvas, type OffcanvasProps} from "./Offcanvas.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {
  BsProps,
  Element,
  LiteralUnion,
  PolymorphicProps,
  SelectCallback,
  Variant,
} from "./types.js";

export interface NavbarOwnProps extends BsProps {
  /** `dark` for light text on a dark background. */
  variant?: LiteralUnion<"light" | "dark">;
  /** The breakpoint from which it is not collapsed, or `true` for always. Defaults to true. */
  expand?: boolean | LiteralUnion<"sm" | "md" | "lg" | "xl" | "xxl">;
  bg?: Variant;
  fixed?: "top" | "bottom";
  sticky?: "top" | "bottom";
  /** Whether the collapsible part is open, below the `expand` breakpoint. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
  /** Called with the `eventKey` (or `href`) of a chosen link. */
  onSelect?: SelectCallback;
  /** Collapse when a link is chosen. */
  collapseOnSelect?: boolean;
  role?: JSX.HTMLAttributes<HTMLElement>["role"];
}
export type NavbarProps<T extends ValidComponent = "nav"> = PolymorphicProps<T, NavbarOwnProps>;

function NavbarRoot<T extends ValidComponent = "nav">(props: NavbarProps<T>) {
  const own = props as NavbarProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "navbar");
  const tag = () => own.as ?? "nav";
  const Tag = dynamic<ValidComponent>(tag);
  const [expanded, setExpanded] = createControllable<boolean>(
    () => own.expanded,
    () => own.defaultExpanded ?? false,
    () => own.onToggle,
  );
  const context = {
    get prefix() {
      return prefix();
    },
    get expanded() {
      return expanded();
    },
    setExpanded,
  };
  const select: SelectCallback = (key, event) => {
    own.onSelect?.(key, event);
    if (own.collapseOnSelect && expanded()) setExpanded(false);
  };
  const expandClass = () => {
    const expand = own.expand ?? true;
    return expand && `${prefix()}-expand${expand === true ? "" : `-${expand}`}`;
  };
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "variant",
    "expand",
    "bg",
    "fixed",
    "sticky",
    "expanded",
    "defaultExpanded",
    "onToggle",
    "onSelect",
    "collapseOnSelect",
    "role",
  );

  return (
    <NavbarContext value={context}>
      <SelectableContext value={select}>
        <Tag
          {...rest}
          role={own.role ?? (tag() === "nav" ? undefined : "navigation")}
          class={[
            own.class,
            prefix(),
            expandClass(),
            own.variant && `${prefix()}-${own.variant}`,
            own.bg && `bg-${own.bg}`,
            own.sticky && `sticky-${own.sticky}`,
            own.fixed && `fixed-${own.fixed}`,
          ]}
        />
      </SelectableContext>
    </NavbarContext>
  );
}

export type NavbarBrandProps<T extends ValidComponent = "a"> = PolymorphicProps<
  T,
  BsProps & {href?: string}
>;

/** An `<a>` if it has an `href`, and a `<span>` otherwise. */
export function NavbarBrand<T extends ValidComponent = "a">(props: NavbarBrandProps<T>) {
  const own = props as NavbarBrandProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "navbar-brand");
  const Tag = dynamic<ValidComponent>(() => own.as ?? (own.href ? "a" : "span"));
  const rest = omit(own, "as", "bsPrefix", "class");
  return <Tag {...rest} class={[own.class, prefix()]} />;
}

export type NavbarToggleProps<T extends ValidComponent = "button"> = PolymorphicProps<
  T,
  BsProps & {
    /** For screen readers. Defaults to `Toggle navigation`. */
    label?: string;
    type?: string;
    onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
    /** Defaults to Bootstrap's icon. */
    children?: Element;
  }
>;

export function NavbarToggle<T extends ValidComponent = "button">(props: NavbarToggleProps<T>) {
  const own = props as NavbarToggleProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "navbar-toggler");
  const navbar = useContext(NavbarContext);
  const tag = () => own.as ?? "button";
  const Tag = dynamic<ValidComponent>(tag);
  const rest = omit(own, "as", "bsPrefix", "class", "label", "type", "onClick", "children");

  return (
    <Tag
      {...rest}
      type={own.type ?? (tag() === "button" ? "button" : undefined)}
      onClick={(event: Parameters<JSX.EventHandler<HTMLElement, MouseEvent>>[0]) => {
        callHandler(own.onClick, event);
        navbar?.setExpanded(!navbar.expanded);
      }}
      aria-label={own.label ?? "Toggle navigation"}
      aria-expanded={navbar?.expanded ? "true" : "false"}
      class={[own.class, prefix(), {collapsed: !navbar?.expanded}]}
    >
      {own.children ?? <span class={[`${prefix()}-icon`]} />}
    </Tag>
  );
}

export const NavbarCollapse = createCollapseComponent<{
  /** Overrides whether the Navbar is expanded. */
  in?: boolean;
}>({
  prefix: "navbar-collapse",
  own: ["in"],
  setup: (props) => {
    const navbar = useContext(NavbarContext);
    return {open: () => props.in ?? navbar?.expanded ?? false};
  },
});
export type NavbarCollapseProps = CollapseBoxProps & {in?: boolean};

export type NavbarOffcanvasProps = Omit<OffcanvasProps, "show" | "renderStaticNode">;

/** An Offcanvas that the Navbar's toggle opens, used instead of `Navbar.Collapse`. */
export function NavbarOffcanvas(props: NavbarOffcanvasProps) {
  const navbar = useContext(NavbarContext);
  return (
    <Offcanvas
      {...props}
      renderStaticNode
      show={navbar?.expanded}
      onHide={() => {
        navbar?.setExpanded(false);
        props.onHide?.();
      }}
    />
  );
}

export const NavbarText = createBsComponent("navbar-text", "span");

export const Navbar = Object.assign(NavbarRoot, {
  Brand: NavbarBrand,
  Collapse: NavbarCollapse,
  Offcanvas: NavbarOffcanvas,
  Text: NavbarText,
  Toggle: NavbarToggle,
});
