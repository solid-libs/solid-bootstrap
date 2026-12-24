import type {Container} from "../types.js";

export const resolveContainer = (container: Container) =>
  (typeof container === "function" ? container() : container) ?? undefined;
