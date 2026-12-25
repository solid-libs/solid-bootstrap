import {createContext} from "solid-js";

export const NavbarContext = createContext<{
  readonly prefix: string;
  readonly expanded: boolean;
  setExpanded: (expanded: boolean) => void;
} | null>(null);
