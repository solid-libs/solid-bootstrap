import {children, createContext, omit, Show, useContext} from "solid-js";
import type {JSX} from "@solidjs/web";
import {mergeStyles} from "./internal/styles.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, Element, LiteralUnion} from "./types.js";

export interface ProgressBarProps
  extends BsProps, Omit<JSX.HTMLAttributes<HTMLDivElement>, "class"> {
  ref?: JSX.Ref<HTMLDivElement>;
  /** Defaults to 0. */
  min?: number;
  /** Defaults to 0. */
  now?: number;
  /** Defaults to 100. */
  max?: number;
  label?: Element;
  /** Shows the label to screen readers only. */
  visuallyHidden?: boolean;
  striped?: boolean;
  /** Moving stripes. */
  animated?: boolean;
  variant?: LiteralUnion<"success" | "danger" | "warning" | "info">;
  /** Other progress bars, to stack them in one. */
  children?: Element;
}

const StackedContext = createContext(false);

export function ProgressBar(props: ProgressBarProps) {
  const isStacked = useContext(StackedContext);
  return (
    <StackedContext value={true}>
      <Bar {...props} isStacked={isStacked} />
    </StackedContext>
  );
}

function Bar(props: ProgressBarProps & {isStacked: boolean}) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "progress");
  const bars = children(() => props.children);
  const min = () => props.min ?? 0;
  const now = () => props.now ?? 0;
  const max = () => props.max ?? 100;
  const width = () => ({
    width: `${Math.round(((now() - min()) / (max() - min())) * 100_000) / 1000}%`,
  });
  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "style",
    "isStacked",
    "min",
    "now",
    "max",
    "label",
    "visuallyHidden",
    "striped",
    "animated",
    "variant",
    "children",
  );

  return (
    <Show
      when={bars()}
      fallback={
        <div
          {...rest}
          role="progressbar"
          class={[props.class, prefix()]}
          // The width of a stacked bar goes on the outer element.
          style={mergeStyles(props.isStacked ? width() : {}, props.style || {})}
          aria-valuenow={now()}
          aria-valuemin={min()}
          aria-valuemax={max()}
        >
          <div
            class={[
              `${prefix()}-bar`,
              props.variant && `bg-${props.variant}`,
              {
                [`${prefix()}-bar-animated`]: !!props.animated,
                [`${prefix()}-bar-striped`]: !!(props.animated || props.striped),
              },
            ]}
            style={props.isStacked ? undefined : width()}
          >
            <Show when={props.visuallyHidden} fallback={props.label}>
              <span class="visually-hidden">{props.label}</span>
            </Show>
          </div>
        </div>
      }
    >
      <div {...rest} class={[props.class, `${prefix()}-stacked`]} style={props.style}>
        {bars()}
      </div>
    </Show>
  );
}
