/** The first element among resolved children. There are none on the server. */
export const findElement = (items: readonly unknown[]) =>
  typeof HTMLElement === "undefined"
    ? undefined
    : items.find((item): item is HTMLElement => item instanceof HTMLElement);
