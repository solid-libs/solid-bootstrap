import {createContext} from "solid-js";

/** The id that connects a control to its label, from `Form.Group`, `Form.Check` or `FloatingLabel`. */
export const FormContext = createContext<{readonly controlId: string | undefined}>({
  controlId: undefined,
});
