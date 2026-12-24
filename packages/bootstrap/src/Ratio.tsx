import {omit} from "solid-js";
import type {JSX} from "@solidjs/web";
import {mergeStyles} from "./internal/styles.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, LiteralUnion} from "./types.js";

export interface RatioProps extends BsProps, Omit<JSX.HTMLAttributes<HTMLDivElement>, "class"> {
  ref?: JSX.Ref<HTMLDivElement>;
  /**
   * One of Bootstrap's ratios, or the height as a part of the width: a fraction below 1, or a
   * percentage. Defaults to `1x1`.
   */
  aspectRatio?: LiteralUnion<"1x1" | "4x3" | "16x9" | "21x9"> | number;
}

const toPercent = (ratio: number) => (ratio <= 0 ? "100%" : `${ratio < 1 ? ratio * 100 : ratio}%`);

/** Keeps its child, such as a video, at a fixed aspect ratio. */
export function Ratio(props: RatioProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "ratio");
  const ratio = () => props.aspectRatio ?? "1x1";
  const style = () => {
    const value = ratio();
    return typeof value === "number" ? {"--bs-aspect-ratio": toPercent(value)} : {};
  };
  const rest = omit(props, "bsPrefix", "class", "style", "aspectRatio");

  return (
    <div
      {...rest}
      style={mergeStyles(props.style || {}, style())}
      class={[prefix(), props.class, typeof ratio() === "string" && `${prefix()}-${ratio()}`]}
    />
  );
}
