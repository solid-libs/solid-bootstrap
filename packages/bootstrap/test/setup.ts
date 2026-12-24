import "bootstrap/dist/css/bootstrap.css";
import {afterEach, beforeEach, expect, vi} from "vitest";
import {cleanup} from "./utils.js";

// Solid reports misuse as coded console warnings. Any of them fails the test.
beforeEach(() => {
  vi.spyOn(console, "warn");
  vi.spyOn(console, "error");
});

afterEach(async () => {
  await cleanup();
  const logged = [...vi.mocked(console.warn).mock.calls, ...vi.mocked(console.error).mock.calls];
  vi.restoreAllMocks();
  expect(logged).toEqual([]);
});
