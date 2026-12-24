import {createEffect} from "solid-js";

/**
 * The latest value of `read`, for effect callbacks that need it but should not run again when it
 * changes. Create it before the effect that uses it. Event handlers can read props directly.
 */
export function createLatest<T>(read: () => T): () => T {
  let latest: T;
  createEffect(
    () => ({value: read()}),
    ({value}) => {
      latest = value;
    },
  );
  return () => latest;
}
