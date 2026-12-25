import {createSignal, untrack} from "solid-js";

/**
 * State that the parent controls when `value()` is defined, and that is kept here otherwise.
 * `onChange` is told about every requested change; a controlled value only changes if the parent
 * changes it.
 */
export function createControllable<T, A extends unknown[] = []>(
  value: () => T | undefined,
  defaultValue: () => T,
  onChange: () => ((value: T, ...args: A) => void) | undefined,
) {
  // Boxed, so that a function value is not mistaken for an updater. The default is read once by design.
  const [inner, setInner] = createSignal({value: untrack(defaultValue)});
  // `null` is a controlled value meaning "none", so only `undefined` falls through.
  const current = () => {
    const controlled = value();
    return controlled === undefined ? inner().value : controlled;
  };
  const set = (next: T, ...args: A) => {
    if (value() === undefined) setInner({value: next});
    onChange()?.(next, ...args);
  };
  return [current, set] as const;
}
