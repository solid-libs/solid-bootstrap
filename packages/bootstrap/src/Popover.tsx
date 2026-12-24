import {createBsComponent} from "./internal/createBsComponent.jsx";
import {createOverlayBox, type OverlayBoxProps} from "./internal/createOverlayBox.jsx";

export type PopoverProps = OverlayBoxProps;

export const Popover = Object.assign(
  createOverlayBox("popover", (props) => <>{props.children}</>),
  {
    Body: createBsComponent("popover-body"),
    Header: createBsComponent("popover-header"),
  },
);
