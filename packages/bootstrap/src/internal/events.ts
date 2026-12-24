import type {JSX} from "@solidjs/web";

/** Calls a handler given as a function or as Solid's bound `[handler, data]` pair. */
export function callHandler<T, E extends Event>(
  handler: JSX.EventHandlerUnion<T, E> | undefined,
  event: E & {currentTarget: T; target: globalThis.Element},
) {
  if (typeof handler === "function") (handler as (event: E) => void)(event);
  else if (handler) (handler[0] as (data: unknown, event: E) => void)(handler[1], event);
}
