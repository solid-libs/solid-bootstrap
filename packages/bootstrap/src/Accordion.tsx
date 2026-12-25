import {createUniqueId, omit, useContext} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {AccordionContext, AccordionItemContext} from "./AccordionContext.js";
import {
  createCollapseComponent,
  type CollapseBoxProps,
} from "./internal/createCollapseComponent.jsx";
import {createBsComponent} from "./internal/createBsComponent.jsx";
import {createControllable} from "./internal/createControllable.js";
import {TRANSITION_KEYS} from "./internal/createTransition.js";
import {callHandler} from "./internal/events.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, EventKey, PolymorphicProps, TransitionCallbacks} from "./types.js";

export type AccordionEventKey = string | string[] | null;

export interface AccordionOwnProps extends BsProps {
  /** The open item, `null` for none, or an array of them with `alwaysOpen`. */
  activeKey?: EventKey | EventKey[] | null;
  defaultActiveKey?: EventKey | EventKey[] | null;
  /** Receives the new `activeKey`. */
  onSelect?: (eventKey: AccordionEventKey, event: Event) => void;
  /** Keep other items open when one is opened. */
  alwaysOpen?: boolean;
  /** Without borders and rounded corners. */
  flush?: boolean;
}
export type AccordionProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  AccordionOwnProps
>;

function AccordionRoot<T extends ValidComponent = "div">(props: AccordionProps<T>) {
  const own = props as AccordionProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "accordion");
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const [active, setActive] = createControllable<EventKey | EventKey[] | null, [Event]>(
    () => own.activeKey,
    () => own.defaultActiveKey ?? null,
    () => (key, event) => own.onSelect?.(key as AccordionEventKey, event),
  );
  const activeKeys = () => [active() ?? []].flat().map(String);

  const context = {
    isActive: (key: EventKey) => activeKeys().includes(String(key)),
    toggle: (eventKey: EventKey, event: Event) => {
      const key = String(eventKey);
      const open = activeKeys();
      const isOpen = open.includes(key);
      if (!own.alwaysOpen) setActive(isOpen ? null : key, event);
      else setActive(isOpen ? open.filter((other) => other !== key) : [...open, key], event);
    },
  };
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "activeKey",
    "defaultActiveKey",
    "onSelect",
    "alwaysOpen",
    "flush",
  );

  return (
    <AccordionContext value={context}>
      <Tag {...rest} class={[own.class, prefix(), {[`${prefix()}-flush`]: !!own.flush}]} />
    </AccordionContext>
  );
}

export interface AccordionItemOwnProps extends BsProps {
  /** Identifies the item in `activeKey`. */
  eventKey: EventKey;
}
export type AccordionItemProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  AccordionItemOwnProps
>;

export function AccordionItem<T extends ValidComponent = "div">(props: AccordionItemProps<T>) {
  const own = props as AccordionItemProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "accordion-item");
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const context = {
    get eventKey() {
      return own.eventKey;
    },
    collapseId: createUniqueId(),
  };
  const rest = omit(own, "as", "bsPrefix", "class", "eventKey");

  return (
    <AccordionItemContext value={context}>
      <Tag {...rest} class={[own.class, prefix()]} />
    </AccordionItemContext>
  );
}

export interface AccordionButtonOwnProps extends BsProps {
  type?: string;
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
}
export type AccordionButtonProps<T extends ValidComponent = "button"> = PolymorphicProps<
  T,
  AccordionButtonOwnProps
>;

export function AccordionButton<T extends ValidComponent = "button">(
  props: AccordionButtonProps<T>,
) {
  const own = props as AccordionButtonProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "accordion-button");
  const accordion = useContext(AccordionContext);
  const item = useContext(AccordionItemContext);
  const tag = () => own.as ?? "button";
  const Tag = dynamic<ValidComponent>(tag);
  const isActive = () => !!item && !!accordion?.isActive(item.eventKey);
  const onClick = (event: Parameters<JSX.EventHandler<HTMLElement, MouseEvent>>[0]) => {
    if (item) accordion?.toggle(item.eventKey, event);
    callHandler(own.onClick, event);
  };
  const rest = omit(own, "as", "bsPrefix", "class", "type", "onClick", "aria-controls");

  return (
    <Tag
      {...rest}
      type={own.type ?? (tag() === "button" ? "button" : undefined)}
      onClick={onClick}
      aria-controls={own["aria-controls"] ?? item?.collapseId}
      aria-expanded={isActive() ? "true" : "false"}
      class={[own.class, prefix(), {collapsed: !isActive()}]}
    />
  );
}

export type AccordionHeaderProps<T extends ValidComponent = "h2"> = PolymorphicProps<
  T,
  BsProps & {
    /** `disabled`, `onClick` and `aria-controls` go to the button. */
    disabled?: boolean;
    onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
    "aria-controls"?: string;
  }
>;

export function AccordionHeader<T extends ValidComponent = "h2">(props: AccordionHeaderProps<T>) {
  const own = props as AccordionHeaderProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "accordion-header");
  const Tag = dynamic<ValidComponent>(() => own.as ?? "h2");
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "disabled",
    "onClick",
    "aria-controls",
    "children",
  );

  return (
    <Tag {...rest} class={[own.class, prefix()]}>
      <AccordionButton
        disabled={own.disabled}
        onClick={own.onClick}
        aria-controls={own["aria-controls"]}
      >
        {own.children}
      </AccordionButton>
    </Tag>
  );
}

/** The collapsing part of an item, for custom layouts. `Accordion.Body` includes one. */
export const AccordionCollapse = createCollapseComponent<{
  /** Defaults to that of the surrounding `Accordion.Item`. */
  eventKey?: EventKey;
}>({
  prefix: "accordion-collapse",
  own: ["eventKey"],
  setup: (props) => {
    const accordion = useContext(AccordionContext);
    const item = useContext(AccordionItemContext);
    return {
      open: () => {
        const key = props.eventKey ?? item?.eventKey;
        return key !== undefined && !!accordion?.isActive(key);
      },
      id: () => item?.collapseId,
    };
  },
});
export type AccordionCollapseProps = CollapseBoxProps & {eventKey?: EventKey};

const AccordionBodyBox = createBsComponent("accordion-body");

export type AccordionBodyProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  BsProps & TransitionCallbacks
>;

export function AccordionBody<T extends ValidComponent = "div">(props: AccordionBodyProps<T>) {
  const own = props as AccordionBodyProps<ValidComponent>;
  const rest = omit(own, ...TRANSITION_KEYS);
  return (
    <AccordionCollapse
      onEnter={own.onEnter}
      onEntering={own.onEntering}
      onEntered={own.onEntered}
      onExit={own.onExit}
      onExiting={own.onExiting}
      onExited={own.onExited}
    >
      <AccordionBodyBox {...rest} />
    </AccordionCollapse>
  );
}

export const Accordion = Object.assign(AccordionRoot, {
  Body: AccordionBody,
  Button: AccordionButton,
  Collapse: AccordionCollapse,
  Header: AccordionHeader,
  Item: AccordionItem,
});
