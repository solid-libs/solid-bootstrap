import {createContext} from "solid-js";

export const ToggleButtonContext = createContext<{
  readonly type: "checkbox" | "radio";
  readonly name: string | undefined;
  isChecked: (value: string | number) => boolean;
  toggle: (value: string | number, event: Event) => void;
  /** Adds a function that makes a button's input match the group's value. Returns its removal. */
  register: (sync: () => void) => () => void;
} | null>(null);
