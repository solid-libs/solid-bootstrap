import {createContext} from "solid-js";

export const ModalContext = createContext<{hide: () => void} | null>(null);
