import {createOverlayBox, type OverlayBoxProps} from "./internal/createOverlayBox.jsx";

export type TooltipProps = OverlayBoxProps;

export const Tooltip = createOverlayBox("tooltip", (props) => (
  <div class={`${props.prefix}-inner`}>{props.children}</div>
));
