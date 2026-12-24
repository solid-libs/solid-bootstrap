import {createSignal, omit, Show, useContext} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {clearOnUnmount, createTransition} from "./internal/createTransition.js";
import {SelectableContext, TabContext, toEventKey} from "./NavContext.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, EventKey, PolymorphicProps, TransitionCallbacks} from "./types.js";

export interface TabPaneOwnProps extends BsProps, TransitionCallbacks {
  eventKey?: EventKey;
  /** Overrides whether the surrounding container considers this pane active. */
  active?: boolean;
  transition?: boolean;
  mountOnEnter?: boolean;
  unmountOnExit?: boolean;
  ref?: JSX.Ref<HTMLElement>;
}

export type TabPaneProps<T extends ValidComponent = "div"> = PolymorphicProps<T, TabPaneOwnProps>;

export function TabPane<T extends ValidComponent = "div">(props: TabPaneProps<T>) {
  const own = props as TabPaneProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "tab-pane");
  const tabs = useContext(TabContext);
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const [node, setNode] = createSignal<HTMLElement>();

  const key = () => toEventKey(own.eventKey);
  const isActive = () => own.active ?? (tabs != null && key() != null && tabs.activeKey === key());
  const animated = () => own.transition ?? tabs?.transition ?? true;
  const ids = () => {
    const eventKey = key();
    if (!tabs || eventKey == null) return {};
    return {id: tabs.paneId(eventKey), "aria-labelledby": tabs.tabId(eventKey)};
  };

  const transition = createTransition({
    in: isActive,
    node,
    mountOnEnter: () => own.mountOnEnter ?? tabs?.mountOnEnter,
    unmountOnExit: () => own.unmountOnExit ?? tabs?.unmountOnExit,
    callbacks: own,
  });
  clearOnUnmount(transition.mounted, () => setNode(undefined));

  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "ref",
    "eventKey",
    "active",
    "transition",
    "mountOnEnter",
    "unmountOnExit",
    "onEnter",
    "onEntering",
    "onEntered",
    "onExit",
    "onExiting",
    "onExited",
  );

  return (
    // Tabs and navs inside the pane are separate from this one.
    <TabContext value={null}>
      <SelectableContext value={null}>
        <Show when={transition.mounted()}>
          <Tag
            role="tabpanel"
            {...rest}
            {...ids()}
            ref={[setNode, own.ref]}
            class={[
              own.class,
              prefix(),
              {active: isActive(), fade: animated(), show: animated() && transition.shown()},
            ]}
          />
        </Show>
      </SelectableContext>
    </TabContext>
  );
}
