import type {ComponentProps, JSX, ValidComponent} from "@solidjs/web";

export type Element = JSX.Element;

/** Any string, while still suggesting the known values. */
export type LiteralUnion<Known extends string> = Known | (string & {});

/** Own props `P`, plus `as` and every prop the rendered element or component accepts. */
export type PolymorphicProps<T extends ValidComponent, P> = P & {
  /** The element or component to render. */
  as?: T;
} & Omit<ComponentProps<T>, keyof P | "as">;

export interface BsProps {
  /** Replaces the default Bootstrap class name, such as `btn`. */
  bsPrefix?: string;
  class?: JSX.ClassValue;
}

export type EventKey = string | number;
export type SelectCallback = (eventKey: string, event: Event) => void;

export type Variant = LiteralUnion<
  "primary" | "secondary" | "success" | "danger" | "warning" | "info" | "dark" | "light"
>;
export type ButtonVariant =
  | Variant
  | "link"
  | "outline-primary"
  | "outline-secondary"
  | "outline-success"
  | "outline-danger"
  | "outline-warning"
  | "outline-info"
  | "outline-dark"
  | "outline-light";

export interface TransitionCallbacks {
  /** Before the enter transition. `appearing` is true when it runs on first render. */
  onEnter?: (node: HTMLElement, appearing: boolean) => void;
  /** Once the enter transition has started. */
  onEntering?: (node: HTMLElement, appearing: boolean) => void;
  /** After the enter transition. */
  onEntered?: (node: HTMLElement, appearing: boolean) => void;
  /** Before the exit transition. */
  onExit?: (node: HTMLElement) => void;
  /** Once the exit transition has started. */
  onExiting?: (node: HTMLElement) => void;
  /** After the exit transition. */
  onExited?: (node: HTMLElement) => void;
}

/** An element, or a function returning one. Use a function for elements that render later. */
export type Container = HTMLElement | null | undefined | (() => HTMLElement | null | undefined);
