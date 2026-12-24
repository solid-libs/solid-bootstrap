import {createContext, useContext} from "solid-js";
import type {Element} from "./types.js";

export const DEFAULT_BREAKPOINTS = ["xxl", "xl", "lg", "md", "sm", "xs"];
export const DEFAULT_MIN_BREAKPOINT = "xs";

export interface ThemeProviderProps {
  /** Replacements for Bootstrap's class names, such as `{btn: "my-btn"}`. */
  prefixes?: Record<string, string>;
  /** Breakpoint names, largest first, for a customised Bootstrap build. */
  breakpoints?: string[];
  minBreakpoint?: string;
  /** Text direction. Use `rtl` with Bootstrap's RTL stylesheet. */
  dir?: "ltr" | "rtl";
  children?: Element;
}

const ThemeContext = createContext<Omit<ThemeProviderProps, "children">>({});

export function ThemeProvider(props: ThemeProviderProps) {
  return <ThemeContext value={props}>{props.children}</ThemeContext>;
}

/** The class name for a component: its `bsPrefix`, then the theme's, then Bootstrap's. */
export function useBootstrapPrefix(prefix: () => string | undefined, defaultPrefix: string) {
  const theme = useContext(ThemeContext);
  return () => prefix() || theme.prefixes?.[defaultPrefix] || defaultPrefix;
}

export function useBootstrapBreakpoints() {
  const theme = useContext(ThemeContext);
  return () => theme.breakpoints ?? DEFAULT_BREAKPOINTS;
}

export function useBootstrapMinBreakpoint() {
  const theme = useContext(ThemeContext);
  return () => theme.minBreakpoint ?? DEFAULT_MIN_BREAKPOINT;
}

export function useIsRTL() {
  const theme = useContext(ThemeContext);
  return () => theme.dir === "rtl";
}
