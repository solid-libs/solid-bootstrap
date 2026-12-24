import {omit, Show} from "solid-js";
import type {JSX} from "@solidjs/web";
import type {Breakpoint} from "./internal/breakpoints.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, LiteralUnion, Variant} from "./types.js";

export interface TableProps extends BsProps, Omit<JSX.HTMLAttributes<HTMLTableElement>, "class"> {
  ref?: JSX.Ref<HTMLTableElement>;
  /** Stripes on rows, or on columns. */
  striped?: boolean | LiteralUnion<"columns">;
  bordered?: boolean;
  borderless?: boolean;
  hover?: boolean;
  size?: LiteralUnion<"sm">;
  variant?: Variant;
  /** Scrolls sideways when too wide: always, or below a breakpoint. */
  responsive?: boolean | LiteralUnion<Exclude<Breakpoint, "xs">>;
}

export function Table(props: TableProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "table");
  const suffix = (value: boolean | string | undefined) =>
    typeof value === "string" ? `-${value}` : "";
  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "striped",
    "bordered",
    "borderless",
    "hover",
    "size",
    "variant",
    "responsive",
  );
  const Content = () => (
    <table
      {...rest}
      class={[
        props.class,
        prefix(),
        props.variant && `${prefix()}-${props.variant}`,
        props.size && `${prefix()}-${props.size}`,
        props.striped && `${prefix()}-striped${suffix(props.striped)}`,
        {
          [`${prefix()}-bordered`]: !!props.bordered,
          [`${prefix()}-borderless`]: !!props.borderless,
          [`${prefix()}-hover`]: !!props.hover,
        },
      ]}
    />
  );

  return (
    <Show when={props.responsive} fallback={<Content />}>
      <div class={[`${prefix()}-responsive${suffix(props.responsive)}`]}>
        <Content />
      </div>
    </Show>
  );
}
