import {createContext} from "solid-js";
import type {EventKey, SelectCallback} from "./types.js";

/** Receives a selection from a NavLink, and later from dropdown and list group items. */
export const SelectableContext = createContext<SelectCallback | null>(null);

export const NavContext = createContext<{
  readonly role: string | false | undefined;
  readonly activeKey: string | null;
} | null>(null);

export const TabContext = createContext<{
  readonly activeKey: string | null;
  readonly transition: boolean | undefined;
  readonly mountOnEnter: boolean | undefined;
  readonly unmountOnExit: boolean | undefined;
  tabId: (key: string) => string;
  paneId: (key: string) => string;
} | null>(null);

/** Event keys are compared as strings. A link without one is identified by its `href`. */
export const toEventKey = (eventKey: EventKey | null | undefined, href?: string) =>
  eventKey != null ? String(eventKey) : href || null;

export const EVENT_KEY_ATTRIBUTE = "data-rr-ui-event-key";
