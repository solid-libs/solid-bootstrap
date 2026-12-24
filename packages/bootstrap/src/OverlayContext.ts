import {createContext} from "solid-js";
import type {JSX} from "@solidjs/web";
import type {Placement} from "./internal/createFloating.js";

/** What an Overlay gives its content: through context, or as an argument to a render function. */
export interface OverlayInjectedProps {
  ref: (node: HTMLElement) => void;
  class: string;
  style: JSX.CSSProperties;
  /** Where the overlay ended up, which differs from the requested placement if it flipped. */
  placement: Placement;
  arrowProps: {ref: (node: HTMLElement) => void; style: JSX.CSSProperties};
}

export const OverlayContext = createContext<OverlayInjectedProps | null>(null);
