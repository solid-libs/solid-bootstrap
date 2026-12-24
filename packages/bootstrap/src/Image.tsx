import type {ComponentProps} from "@solidjs/web";
import {createBsComponent, createStyledComponent} from "./internal/createBsComponent.jsx";

export interface ImageOwnProps {
  /** Scales down to fit the parent. */
  fluid?: boolean;
  rounded?: boolean;
  roundedCircle?: boolean;
  thumbnail?: boolean;
}
const OWN_KEYS = ["fluid", "rounded", "roundedCircle", "thumbnail"] as const;

const imageClass = (props: ImageOwnProps, prefix: string) => ({
  [`${prefix}-fluid`]: !!props.fluid,
  rounded: !!props.rounded,
  "rounded-circle": !!props.roundedCircle,
  [`${prefix}-thumbnail`]: !!props.thumbnail,
});

export const Image = createStyledComponent<ImageOwnProps, "img">({
  as: "img",
  prefix: "img",
  own: OWN_KEYS,
  class: imageClass,
});
export type ImageProps = ComponentProps<typeof Image<"img">>;

/** An `Image` that is `fluid` by default. */
export const FigureImage = createStyledComponent<ImageOwnProps, "img">({
  as: "img",
  prefix: "img",
  own: OWN_KEYS,
  class: (props, prefix) => [
    "figure-img",
    imageClass(props, prefix),
    {[`${prefix}-fluid`]: props.fluid !== false},
  ],
});
export const FigureCaption = createBsComponent("figure-caption", "figcaption");

export const Figure = Object.assign(createBsComponent("figure", "figure"), {
  Image: FigureImage,
  Caption: FigureCaption,
});
