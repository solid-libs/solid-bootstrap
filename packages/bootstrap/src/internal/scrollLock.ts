const FIXED = ".fixed-top, .fixed-bottom, .is-fixed, .sticky-top";
const STICKY = ".sticky-top";

let locks = 0;
let unlock: (() => void) | undefined;
let width = 0;

/** Width of the page scrollbar that the lock removed, or 0. */
export const lockedScrollbarWidth = () => width;

/**
 * Stops the page scrolling behind a modal, and pads it so that nothing moves when the scrollbar
 * goes. Does what Bootstrap's own ScrollBarHelper does. Returns a function that releases it.
 */
export function lockScroll() {
  locks += 1;
  unlock ??= apply();
  return () => {
    locks -= 1;
    if (locks) return;
    unlock?.();
    unlock = undefined;
  };
}

function apply() {
  const undo: (() => void)[] = [];
  const {body, documentElement} = document;
  width = window.innerWidth - documentElement.clientWidth;

  const set = (element: HTMLElement, property: string, value: string) => {
    const previous = element.style.getPropertyValue(property);
    element.style.setProperty(property, value);
    undo.push(() => element.style.setProperty(property, previous));
  };
  const adjust = (element: HTMLElement, property: string, by: number) =>
    set(
      element,
      property,
      `${parseFloat(getComputedStyle(element).getPropertyValue(property)) + by}px`,
    );

  if (width > 0) {
    // Elements that do not span the page are not affected by the scrollbar.
    const spans = (element: HTMLElement) => window.innerWidth <= element.clientWidth + width;
    const fixed = [...document.querySelectorAll<HTMLElement>(FIXED)].filter(spans);
    const sticky = [...document.querySelectorAll<HTMLElement>(STICKY)].filter(spans);
    adjust(body, "padding-right", width);
    for (const element of fixed) adjust(element, "padding-right", width);
    for (const element of sticky) adjust(element, "margin-right", -width);
  }
  set(body, "overflow", "hidden");
  body.classList.add("modal-open");

  return () => {
    width = 0;
    for (const restore of undo.reverse()) restore();
    body.classList.remove("modal-open");
  };
}
