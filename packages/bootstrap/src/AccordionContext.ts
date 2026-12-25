import {createContext, useContext} from "solid-js";
import type {JSX} from "@solidjs/web";
import {callHandler} from "./internal/events.js";
import type {EventKey} from "./types.js";

export const AccordionContext = createContext<{
  isActive: (eventKey: EventKey) => boolean;
  toggle: (eventKey: EventKey, event: Event) => void;
} | null>(null);

export const AccordionItemContext = createContext<{
  readonly eventKey: EventKey;
  readonly collapseId: string;
} | null>(null);

/**
 * A click handler that opens or closes an accordion item, for a custom toggle. Pass the key as a
 * function if it comes from a prop or a signal.
 */
export function useAccordionButton(
  eventKey: EventKey | (() => EventKey),
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>,
) {
  const accordion = useContext(AccordionContext);
  return (event: Parameters<JSX.EventHandler<HTMLElement, MouseEvent>>[0]) => {
    accordion?.toggle(typeof eventKey === "function" ? eventKey() : eventKey, event);
    callHandler(onClick, event);
  };
}
