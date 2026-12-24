import {flush} from "solid-js";
import {render as solidRender, type JSX} from "@solidjs/web";
import {expect} from "vitest";

const disposers: (() => void)[] = [];

export function render(ui: () => JSX.Element) {
  const host = document.createElement("div");
  document.body.append(host);
  const dispose = solidRender(ui, host);
  let disposed = false;
  const unmount = () => {
    if (disposed) return;
    disposed = true;
    dispose();
    flush();
    host.remove();
  };
  disposers.push(unmount);
  flush();
  return {host, unmount};
}

export async function cleanup() {
  for (const dispose of disposers.splice(0)) dispose();
  await wait(0);
  document.body.removeAttribute("style");
}

export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function $<T extends HTMLElement = HTMLElement>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`Nothing matches ${selector}`);
  return found;
}
export const exists = (selector: string) => document.querySelector(selector) !== null;

export const gone = (selector: string) => expect.poll(() => exists(selector)).toBe(false);
/** Waits for the element to finish fading in. */
export const shown = (selector: string) =>
  expect
    .poll(() => {
      const element = document.querySelector(selector);
      return (
        !!element?.classList.contains("show") &&
        element.getAnimations({subtree: true}).length === 0 &&
        getComputedStyle(element).visibility === "visible"
      );
    })
    .toBe(true);
