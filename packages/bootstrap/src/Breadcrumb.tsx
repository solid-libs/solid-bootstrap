import {omit, Show} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {Anchor} from "./Anchor.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, Element, PolymorphicProps} from "./types.js";

export interface BreadcrumbItemOwnProps extends BsProps {
  /** Marks the current page, which is not a link. */
  active?: boolean;
  href?: string;
  target?: string;
  title?: string;
  /** Replaces the link element. */
  linkAs?: ValidComponent;
  /** More props for the link. */
  linkProps?: Record<string, unknown>;
  children?: Element;
}

export type BreadcrumbItemProps<T extends ValidComponent = "li"> = PolymorphicProps<
  T,
  BreadcrumbItemOwnProps
>;

export function BreadcrumbItem<T extends ValidComponent = "li">(props: BreadcrumbItemProps<T>) {
  const own = props as BreadcrumbItemProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "breadcrumb-item");
  const Tag = dynamic<ValidComponent>(() => own.as ?? "li");
  const Link = dynamic<ValidComponent>(() => own.linkAs ?? Anchor);
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "active",
    "href",
    "target",
    "title",
    "linkAs",
    "linkProps",
    "children",
  );

  return (
    <Tag
      {...rest}
      class={[prefix(), own.class, {active: !!own.active}]}
      aria-current={own.active ? "page" : undefined}
    >
      <Show
        when={own.active}
        fallback={
          <Link {...own.linkProps} href={own.href} title={own.title} target={own.target}>
            {own.children}
          </Link>
        }
      >
        {own.children}
      </Show>
    </Tag>
  );
}

export interface BreadcrumbOwnProps extends BsProps {
  /** The accessible name. Defaults to `breadcrumb`. */
  label?: string;
  /** More props for the `<ol>`. */
  listProps?: JSX.OlHTMLAttributes<HTMLOListElement>;
  children?: Element;
}

export type BreadcrumbProps<T extends ValidComponent = "nav"> = PolymorphicProps<
  T,
  BreadcrumbOwnProps
>;

function BreadcrumbRoot<T extends ValidComponent = "nav">(props: BreadcrumbProps<T>) {
  const own = props as BreadcrumbProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "breadcrumb");
  const Tag = dynamic<ValidComponent>(() => own.as ?? "nav");
  const rest = omit(own, "as", "bsPrefix", "label", "listProps", "children");

  return (
    <Tag aria-label={own.label ?? "breadcrumb"} {...rest}>
      <ol {...own.listProps} class={[prefix(), own.listProps?.class]}>
        {own.children}
      </ol>
    </Tag>
  );
}

export const Breadcrumb = Object.assign(BreadcrumbRoot, {Item: BreadcrumbItem});
