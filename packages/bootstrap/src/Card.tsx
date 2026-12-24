import {omit, Show} from "solid-js";
import {dynamic, type ComponentProps, type ValidComponent} from "@solidjs/web";
import {CardHeaderContext} from "./CardHeaderContext.js";
import {createBsComponent, createStyledComponent} from "./internal/createBsComponent.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, Element, LiteralUnion, PolymorphicProps, Variant} from "./types.js";

export const CardBody = createBsComponent("card-body");
export const CardFooter = createBsComponent("card-footer");
export const CardGroup = createBsComponent("card-group");
export const CardImgOverlay = createBsComponent("card-img-overlay");
export const CardLink = createBsComponent("card-link", "a");
export const CardSubtitle = createBsComponent("card-subtitle", "div", "h6");
export const CardText = createBsComponent("card-text", "p");
export const CardTitle = createBsComponent("card-title", "div", "h5");

export interface CardImgOwnProps {
  /** Which edge of the card the image is on. */
  variant?: LiteralUnion<"top" | "bottom">;
}
export const CardImg = createStyledComponent<CardImgOwnProps, "img">({
  as: "img",
  prefix: "card-img",
  own: ["variant"],
  class: ({variant}, prefix) => (variant ? `${prefix}-${variant}` : prefix),
});
export type CardImgProps = ComponentProps<typeof CardImg<"img">>;

export type CardHeaderProps<T extends ValidComponent = "div"> = PolymorphicProps<T, BsProps>;

/** A Nav with the `tabs` or `pills` variant inside it fits itself to the header. */
export function CardHeader<T extends ValidComponent = "div">(props: CardHeaderProps<T>) {
  const own = props as CardHeaderProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "card-header");
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const rest = omit(own, "as", "bsPrefix", "class");
  return (
    <CardHeaderContext value={prefix}>
      <Tag {...rest} class={[own.class, prefix()]} />
    </CardHeaderContext>
  );
}

export interface CardOwnProps extends BsProps {
  bg?: Variant;
  border?: Variant;
  /** Wraps the content in a `Card.Body`. */
  body?: boolean;
  children?: Element;
}

export type CardProps<T extends ValidComponent = "div"> = PolymorphicProps<T, CardOwnProps>;

function CardRoot<T extends ValidComponent = "div">(props: CardProps<T>) {
  const own = props as CardProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "card");
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const rest = omit(own, "as", "bsPrefix", "class", "bg", "border", "body", "children");

  return (
    <Tag
      {...rest}
      class={[
        own.class,
        prefix(),
        own.bg && `text-bg-${own.bg}`,
        own.border && `border-${own.border}`,
      ]}
    >
      <Show when={own.body} fallback={own.children}>
        <CardBody>{own.children}</CardBody>
      </Show>
    </Tag>
  );
}

export const Card = Object.assign(CardRoot, {
  Body: CardBody,
  Footer: CardFooter,
  Header: CardHeader,
  Img: CardImg,
  ImgOverlay: CardImgOverlay,
  Link: CardLink,
  Subtitle: CardSubtitle,
  Text: CardText,
  Title: CardTitle,
});
