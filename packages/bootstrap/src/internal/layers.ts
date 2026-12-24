/**
 * The open modals and dismissable overlays, in the order they opened. One keydown listener serves
 * them all, so Escape closes only the topmost.
 */
export interface Layer {
  /** Omit for layers that Escape should pass over. */
  onEscape?: (event: KeyboardEvent) => void;
  /** Set for modals: keeps Tab inside this element while `trapped()` is true. */
  modal?: {node: HTMLElement; trapped: () => boolean};
}

const layers: Layer[] = [];
let controller: AbortController | undefined;

export function pushLayer(layer: Layer) {
  layers.push(layer);
  if (!controller) {
    controller = new AbortController();
    listen(controller.signal);
  }
  return () => {
    layers.splice(layers.indexOf(layer), 1);
    if (layers.length) return;
    controller?.abort();
    controller = undefined;
  };
}

export const isTopModal = (node: HTMLElement) => topModal()?.node === node;

const topModal = () => layers.findLast((layer) => layer.modal)?.modal;

const TABBABLE = [
  "a[href]",
  "button",
  "input:not([type=hidden])",
  "select",
  "textarea",
  "summary",
  "iframe",
  "audio[controls]",
  "video[controls]",
  "[contenteditable]:not([contenteditable=false])",
  "[tabindex]",
].join();

export function getTabbable(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter(
    (node) =>
      node.tabIndex >= 0 &&
      !node.matches(":disabled") &&
      node.checkVisibility({checkVisibilityCSS: true}) &&
      !isUncheckedRadio(node),
  );
}

/** Tab only reaches the checked radio of a group. */
function isUncheckedRadio(node: HTMLElement) {
  if (!(node instanceof HTMLInputElement) || node.type !== "radio" || !node.name) return false;
  if (node.checked) return false;
  const group = (node.form ?? document).querySelectorAll<HTMLInputElement>(
    `input[type=radio][name="${CSS.escape(node.name)}"]:checked`,
  );
  return [...group].some((other) => other.form === node.form);
}

/** The child of `<body>` that contains a node: a widget's popup and the app root are separate. */
function bodyChild(node: Node | null) {
  while (node && node.parentNode !== document.body) node = node.parentNode;
  return node;
}

function listen(signal: AbortSignal) {
  let tabbing = false;

  document.addEventListener(
    "keydown",
    (event) => {
      // Something inside, such as a date picker, has already handled this key.
      if (event.defaultPrevented) return;
      if (event.key === "Escape") {
        layers.findLast((layer) => layer.onEscape)?.onEscape?.(event);
        return;
      }
      const modal = topModal();
      if (event.key !== "Tab" || !modal?.trapped()) return;

      const tabbable = getTabbable(modal.node);
      const [from, to] = event.shiftKey
        ? [tabbable[0], tabbable.at(-1)]
        : [tabbable.at(-1), tabbable[0]];
      const active = document.activeElement;
      if (!tabbable.length || active === from || (event.shiftKey && active === modal.node)) {
        event.preventDefault();
        (to ?? modal.node).focus();
        return;
      }
      tabbing = true;
      setTimeout(() => {
        tabbing = false;
      });
    },
    {signal},
  );

  // Only Tab is contained. Focus moved by a click or a script is left alone, because pulling it
  // back would break date pickers and other widgets that attach their popup to <body>.
  document.addEventListener(
    "focusin",
    (event) => {
      const modal = topModal();
      const target = event.target as Node;
      const from = event.relatedTarget as Node | null;
      if (!tabbing || !modal?.trapped() || modal.node.contains(target)) return;
      if (modal.node.contains(from) || bodyChild(target) !== bodyChild(from)) {
        (getTabbable(modal.node)[0] ?? modal.node).focus();
      }
    },
    {signal},
  );
}
