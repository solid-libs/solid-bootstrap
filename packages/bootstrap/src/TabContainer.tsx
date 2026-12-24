import {createUniqueId} from "solid-js";
import {createControllable} from "./internal/createControllable.js";
import {SelectableContext, TabContext, toEventKey} from "./NavContext.js";
import type {Element, EventKey, SelectCallback} from "./types.js";

export interface TabContainerProps {
  /** Prefix for the ids that connect tabs and panes. Generated if omitted. */
  id?: string;
  activeKey?: EventKey;
  defaultActiveKey?: EventKey;
  onSelect?: SelectCallback;
  /** Fade between panes. Defaults to true. */
  transition?: boolean;
  /** Do not render a pane until it is first shown. */
  mountOnEnter?: boolean;
  /** Remove a pane when it is hidden. */
  unmountOnExit?: boolean;
  /** Custom ids for the tab and pane of an event key. */
  generateChildId?: (eventKey: EventKey, type: "tab" | "pane") => string;
  children?: Element;
}

export function TabContainer(props: TabContainerProps) {
  const uniqueId = createUniqueId();
  const [activeKey, setActiveKey] = createControllable<EventKey | undefined, [Event]>(
    () => props.activeKey,
    () => props.defaultActiveKey,
    () => (key, event) => props.onSelect?.(String(key), event),
  );
  const childId = (key: string, type: "tab" | "pane") =>
    props.generateChildId?.(key, type) ?? `${props.id ?? uniqueId}-${type}-${key}`;

  const context = {
    get activeKey() {
      return toEventKey(activeKey());
    },
    get transition() {
      return props.transition;
    },
    get mountOnEnter() {
      return props.mountOnEnter;
    },
    get unmountOnExit() {
      return props.unmountOnExit;
    },
    tabId: (key: string) => childId(key, "tab"),
    paneId: (key: string) => childId(key, "pane"),
  };

  return (
    <TabContext value={context}>
      <SelectableContext value={(key, event) => setActiveKey(key, event)}>
        {props.children}
      </SelectableContext>
    </TabContext>
  );
}
