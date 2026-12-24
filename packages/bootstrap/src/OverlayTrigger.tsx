import {children, createEffect, createMemo, createSignal, omit} from "solid-js";
import {createControllable} from "./internal/createControllable.js";
import {findElement} from "./internal/findElement.js";
import {Overlay, type OverlayChildren, type OverlayProps} from "./Overlay.jsx";
import type {Element} from "./types.js";

export type OverlayTriggerType = "hover" | "click" | "focus";

export interface OverlayTriggerProps extends Omit<OverlayProps, "children" | "target" | "onHide"> {
  /** A Tooltip or Popover, or a function as described for `Overlay`. */
  overlay: OverlayChildren;
  /** Defaults to `["hover", "focus"]`. Avoid `hover` alone, which keyboard users cannot reach. */
  trigger?: OverlayTriggerType | OverlayTriggerType[];
  /** Milliseconds to wait before showing and hiding. */
  delay?: number | {show: number; hide: number};
  defaultShow?: boolean;
  onToggle?: (show: boolean) => void;
  /**
   * One element, or a function whose `ref` goes on the element that triggers the overlay. Use a
   * function when the component you render does not have a single root element.
   */
  children: Element | ((props: {ref: (node: globalThis.Element) => void}) => Element);
}

export function OverlayTrigger(props: OverlayTriggerProps) {
  const [show, setShow] = createControllable<boolean>(
    () => props.show,
    () => !!props.defaultShow,
    () => props.onToggle,
  );
  const [refNode, setRefNode] = createSignal<globalThis.Element>();
  const [overlayNode, setOverlayNode] = createSignal<HTMLElement>();
  const resolved = children(() => {
    const child = props.children;
    return typeof child === "function"
      ? child({ref: (node) => void setRefNode(() => node)})
      : child;
  });
  const target = createMemo(() => refNode() ?? findElement(resolved.toArray()));
  const triggers = createMemo(() => [props.trigger ?? ["hover", "focus"]].flat().join());

  let timer: ReturnType<typeof setTimeout> | undefined;
  const toggle = (next: boolean, delay = 0) => {
    clearTimeout(timer);
    if (delay > 0) timer = setTimeout(() => toggle(next), delay);
    else if (show() !== next) setShow(next);
  };
  const toggleLater = (next: boolean) => {
    const {delay} = props;
    toggle(next, typeof delay === "object" ? delay[next ? "show" : "hide"] : delay);
  };

  createEffect(
    () => [target(), triggers()] as const,
    ([node, types]) => {
      if (!node) return;
      const controller = new AbortController();
      const {signal} = controller;
      const open = () => toggleLater(true);
      const close = () => toggleLater(false);
      if (types.includes("click")) {
        node.addEventListener("click", () => toggle(!show()), {signal});
      }
      if (types.includes("focus")) {
        node.addEventListener("focusin", open, {signal});
        node.addEventListener("focusout", close, {signal});
      }
      if (types.includes("hover")) {
        node.addEventListener("mouseenter", open, {signal});
        node.addEventListener("mouseleave", close, {signal});
      }
      return () => {
        controller.abort();
        clearTimeout(timer);
      };
    },
  );

  createEffect(
    () => [target(), show() ? overlayNode() : undefined] as const,
    ([node, overlay]) => {
      if (!node || !overlay?.id) return;
      const previous = node.getAttribute("aria-describedby");
      node.setAttribute("aria-describedby", previous ? `${previous} ${overlay.id}` : overlay.id);
      return () => {
        if (previous == null) node.removeAttribute("aria-describedby");
        else node.setAttribute("aria-describedby", previous);
      };
    },
  );

  const onHide = (event: Event) => {
    // The trigger's own click handler deals with this one.
    const onTrigger = event.type !== "keydown" && event.composedPath().includes(target()!);
    if (!onTrigger || !triggers().includes("click")) toggle(false);
  };

  const rest = omit(
    props,
    "overlay",
    "trigger",
    "delay",
    "defaultShow",
    "onToggle",
    "children",
    "show",
  );

  return (
    <>
      {resolved()}
      <Overlay
        {...rest}
        show={show()}
        target={target()}
        onHide={onHide}
        ref={(node) => {
          setOverlayNode(node);
          props.ref?.(node);
        }}
      >
        {props.overlay}
      </Overlay>
    </>
  );
}
