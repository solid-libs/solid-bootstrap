import {createContext, useContext} from "solid-js";
import {createBsComponent} from "./internal/createBsComponent.jsx";
import type {NavLinkOwnProps} from "./NavLink.jsx";
import {TabContainer} from "./TabContainer.jsx";
import {TabPane, type TabPaneOwnProps} from "./TabPane.jsx";
import type {JSX} from "@solidjs/web";
import type {Element} from "./types.js";

export interface TabProps
  extends TabPaneOwnProps, Omit<JSX.HTMLAttributes<HTMLElement>, "title" | "class" | "ref"> {
  /** The tab's label. A tab without one gets a pane but no button. */
  title: Element;
  disabled?: boolean;
  /** Class for the tab's button. `class` goes to the pane. */
  tabClass?: JSX.ClassValue;
  /** More attributes for the tab's button. */
  tabAttrs?: Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, keyof NavLinkOwnProps> &
    Record<`data-${string}`, unknown>;
}

/** True while `Tabs` is reading its children. */
export const TabsContext = createContext(false);

/** Describes one tab to `Tabs`, which renders both its button and its pane. */
function TabRoot(props: TabProps): Element {
  if (!useContext(TabsContext)) {
    throw new Error(
      "solid-bootstrap: <Tab> must be a child of <Tabs>. For custom layouts use Tab.Container, Tab.Content and Tab.Pane.",
    );
  }
  return props as unknown as Element;
}

export const TabContent = createBsComponent("tab-content");

export const Tab = Object.assign(TabRoot, {
  Container: TabContainer,
  Content: TabContent,
  Pane: TabPane,
});
