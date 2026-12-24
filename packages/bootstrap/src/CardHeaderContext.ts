import {createContext} from "solid-js";

/** The class name of the surrounding `Card.Header`, for a Nav inside it. */
export const CardHeaderContext = createContext<(() => string) | null>(null);
