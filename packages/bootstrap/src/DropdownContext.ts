import {createContext} from "solid-js";
import type {JSX} from "@solidjs/web";
import type {AlignType, DropDirection} from "./internal/dropdownPlacement.js";

export type DropdownToggleSource = "click" | "keydown" | "rootClose" | "select";

type KeyboardHandler = JSX.EventHandler<HTMLElement, KeyboardEvent>;

export const DropdownContext = createContext<{
  readonly show: boolean;
  readonly drop: DropDirection;
  readonly align: AlignType | undefined;
  /** Whether a click outside, or Escape, may close the menu. */
  readonly rootClose: boolean;
  readonly toggleNode: HTMLElement | undefined;
  readonly toggleId: string | undefined;
  readonly menuRole: string | undefined;
  setToggleNode: (node: HTMLElement) => void;
  setToggleId: (id: string) => void;
  setMenuNode: (node: HTMLElement) => void;
  setMenuRole: (role: string | undefined) => void;
  /** Called once the menu can take focus. */
  onReady: (menu: HTMLElement) => void;
  toggle: (show: boolean, event: Event, source: DropdownToggleSource) => void;
  select: (eventKey: string | null, event: Event) => void;
  onKeyDown: (event: Parameters<KeyboardHandler>[0]) => void;
} | null>(null);
