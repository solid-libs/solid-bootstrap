import {dynamic, type JSX} from "@solidjs/web";
import {createComponent, type Component} from "solid-js";

// MDX compiles pages to calls of a JSX runtime, which Solid does not have. This is one: small,
// and good enough for text, whose elements never change.
const elements = new Map<string, Component<Record<string, unknown>>>();

function element(name: string) {
  let component = elements.get(name);
  if (!component) {
    component = dynamic(() => name as "div") as Component<Record<string, unknown>>;
    elements.set(name, component);
  }
  return component;
}

export function jsx(
  type: string | Component<Record<string, unknown>>,
  props: Record<string, unknown>,
): JSX.Element {
  return createComponent(typeof type === "string" ? element(type) : type, props);
}

export {jsx as jsxs, jsx as jsxDEV};

export const Fragment = (props: {children?: JSX.Element}) => <>{props.children}</>;
