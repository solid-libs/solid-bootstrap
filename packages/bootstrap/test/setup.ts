import "bootstrap/dist/css/bootstrap.css";
import {attribution} from "solid-js/attribution";
import {afterEach, beforeEach, expect, vi} from "vitest";
import {cleanup} from "./utils.js";

// Solid reports misuse as coded console warnings. Any of them fails the test. The dev server also
// turns this on: it finds effects that feed themselves or each other. Its cost checks are time
// budgets, which depend on how busy the machine is.
attribution.enable({checks: false});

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
