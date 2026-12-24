import {omit, Show} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {Anchor} from "./Anchor.jsx";
import {createStyledComponent} from "./internal/createBsComponent.jsx";
import type {Element, PolymorphicProps} from "./types.js";

export interface PageItemOwnProps {
  active?: boolean;
  disabled?: boolean;
  /** Read out after the active page. Defaults to `(current)`. */
  activeLabel?: string;
  href?: string;
  linkStyle?: JSX.CSSProperties | string;
  linkClass?: JSX.ClassValue;
  /** `class`, `style` and `ref` go to the `<li>`, and other props to the link in it. */
  class?: JSX.ClassValue;
  style?: JSX.CSSProperties | string;
  ref?: JSX.Ref<HTMLLIElement>;
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
  children?: Element;
}

export type PageItemProps<T extends ValidComponent = typeof Anchor> = PolymorphicProps<
  T,
  PageItemOwnProps
>;

export function PageItem<T extends ValidComponent = typeof Anchor>(props: PageItemProps<T>) {
  const own = props as PageItemProps<ValidComponent>;
  const isLink = () => !own.active && !own.disabled;
  const Tag = dynamic<ValidComponent>(() => (isLink() ? (own.as ?? Anchor) : "span"));
  const rest = omit(
    own,
    "as",
    "active",
    "disabled",
    "activeLabel",
    "href",
    "linkStyle",
    "linkClass",
    "class",
    "style",
    "ref",
    "onClick",
    "children",
  );

  return (
    <li
      ref={own.ref}
      style={own.style}
      class={[own.class, "page-item", {active: !!own.active, disabled: !!own.disabled}]}
    >
      <Tag
        {...rest}
        href={isLink() ? own.href : undefined}
        onClick={own.disabled ? undefined : own.onClick}
        class={["page-link", own.linkClass]}
        style={own.linkStyle}
      >
        {own.children}
        <Show when={own.active && (own.activeLabel ?? "(current)")}>
          {(label) => <span class="visually-hidden">{label()}</span>}
        </Show>
      </Tag>
    </li>
  );
}

const createPageButton = (symbol: string, label: string) =>
  function PageButton<T extends ValidComponent = typeof Anchor>(props: PageItemProps<T>) {
    const own = props as PageItemProps;
    return (
      <PageItem {...own}>
        <span aria-hidden="true">{own.children ?? symbol}</span>
        <span class="visually-hidden">{label}</span>
      </PageItem>
    );
  };

export interface PaginationOwnProps {
  size?: "sm" | "lg";
}

export const Pagination = Object.assign(
  createStyledComponent<PaginationOwnProps, "ul">({
    as: "ul",
    prefix: "pagination",
    own: ["size"],
    class: ({size}, prefix) => [prefix, size && `${prefix}-${size}`],
  }),
  {
    Item: PageItem,
    First: createPageButton("«", "First"),
    Prev: createPageButton("‹", "Previous"),
    Ellipsis: createPageButton("…", "More"),
    Next: createPageButton("›", "Next"),
    Last: createPageButton("»", "Last"),
  },
);
