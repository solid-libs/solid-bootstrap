import {children, createMemo, createUniqueId, For, omit, Show} from "solid-js";
import type {JSX} from "@solidjs/web";
import {createControllable} from "./internal/createControllable.js";
import {Nav, NavItem, type NavOwnProps} from "./Nav.jsx";
import {NavLink} from "./NavLink.jsx";
import {TabContent, TabsContext, type TabProps} from "./Tab.jsx";
import {TabContainer, type TabContainerProps} from "./TabContainer.jsx";
import {TabPane} from "./TabPane.jsx";
import type {EventKey} from "./types.js";

export interface TabsProps
  extends
    Omit<TabContainerProps, "generateChildId">,
    Pick<NavOwnProps, "bsPrefix" | "class" | "variant" | "fill" | "justify" | "onKeyDown">,
    Omit<
      JSX.HTMLAttributes<HTMLUListElement>,
      "id" | "class" | "role" | "onSelect" | "onKeyDown" | "children"
    > {
  ref?: JSX.Ref<HTMLUListElement>;
}

export function Tabs(props: TabsProps) {
  return (
    <TabsContext value={true}>
      <TabsLayout {...props} />
    </TabsContext>
  );
}

function TabsLayout(props: TabsProps) {
  const uniqueId = createUniqueId();
  const id = () => props.id ?? uniqueId;
  const resolved = children(() => props.children);
  const tabs = createMemo(() => resolved.toArray().filter(isTab));
  const firstKey = () => tabs().find((tab) => tab.eventKey != null)?.eventKey;
  const [selected, setSelected] = createControllable<EventKey | undefined, [Event]>(
    () => props.activeKey,
    () => props.defaultActiveKey,
    () => (key, event) => props.onSelect?.(String(key), event),
  );

  const rest = omit(
    props,
    "activeKey",
    "defaultActiveKey",
    "onSelect",
    "transition",
    "mountOnEnter",
    "unmountOnExit",
    "children",
  );

  return (
    <TabContainer
      id={id()}
      activeKey={selected() ?? firstKey()}
      onSelect={(key, event) => setSelected(key, event)}
      transition={props.transition}
      mountOnEnter={props.mountOnEnter}
      unmountOnExit={props.unmountOnExit}
    >
      <Nav {...rest} id={id()} as="ul" role="tablist" variant={props.variant ?? "tabs"}>
        <For each={tabs()}>{(tab) => <TabButton tab={tab} />}</For>
      </Nav>
      <TabContent>
        <For each={tabs()}>{(tab) => <TabPane {...paneProps(tab)} />}</For>
      </TabContent>
    </TabContainer>
  );
}

function TabButton(props: {tab: TabProps}) {
  // Read once: each read of a JSX prop creates new elements.
  const title = children(() => props.tab.title);
  return (
    <Show when={title() != null}>
      <NavItem as="li" role="presentation">
        <NavLink
          as="button"
          {...props.tab.tabAttrs}
          eventKey={props.tab.eventKey}
          disabled={props.tab.disabled}
          class={props.tab.tabClass}
        >
          {title()}
        </NavLink>
      </NavItem>
    </Show>
  );
}

const isTab = (child: unknown): child is TabProps =>
  typeof child === "object" && child !== null && "eventKey" in child;

const paneProps = (tab: TabProps) => omit(tab, "title", "disabled", "tabClass", "tabAttrs");
