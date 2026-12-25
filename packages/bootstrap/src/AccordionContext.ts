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

/** A click handler that opens or closes an accordion item, for a custom toggle. */
export function useAccordionButton(
  eventKey: EventKey,
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>,
) {
  const accordion = useContext(AccordionContext);
  return (event: Parameters<JSX.EventHandler<HTMLElement, MouseEvent>>[0]) => {
    accordion?.toggle(eventKey, event);
    callHandler(onClick, event);
  };
}
