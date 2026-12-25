import {createEffect, createSignal, onFlush} from "solid-js";
import {
  arrow,
  autoPlacement,
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  type Alignment,
  type ComputePositionConfig,
  type Placement as FloatingPlacement,
  type ReferenceElement,
} from "@floating-ui/dom";
import type {JSX} from "@solidjs/web";

export type Placement = FloatingPlacement | "auto" | "auto-start" | "auto-end";
/** `[along the target's edge, away from the target]`, in pixels. */
export type Offset = readonly [skidding: number, distance: number];
export type FloatingConfig = Partial<ComputePositionConfig>;

export interface FloatingOptions {
  target: () => ReferenceElement | undefined;
  node: () => HTMLElement | undefined;
  arrow: () => HTMLElement | undefined;
  placement: () => Placement;
  offset: () => Offset;
  flip: () => boolean;
  /** Space to keep from the edge of the viewport. */
  padding: () => number;
  config: () => FloatingConfig | undefined;
}

interface Position {
  x: number;
  y: number;
  placement: FloatingPlacement;
  arrowX: number | undefined;
  arrowY: number | undefined;
}

/** Keeps `node` positioned next to `target`. Everything is undefined until the first measurement. */
export function createFloating(options: FloatingOptions) {
  const [position, setPosition] = createSignal<Position>();
  let update = () => {};

  createEffect(
    () => options.node(),
    (node) => {
      // After this flush: an effect must not write what rendering has just read.
      if (!node) onFlush(() => setPosition(undefined));
    },
  );

  createEffect(
    () => ({
      target: options.target(),
      node: options.node(),
      arrow: options.arrow(),
      placement: options.placement(),
      offset: options.offset(),
      flip: options.flip(),
      padding: options.padding(),
      config: options.config(),
    }),
    ({
      target,
      node,
      arrow: arrowNode,
      placement,
      offset: distance,
      flip: flips,
      padding,
      config,
    }) => {
      if (!target || !node) return;
      let live = true;
      const isAuto = placement.startsWith("auto");
      const settings: FloatingConfig = {
        ...(!isAuto && {placement: placement as FloatingPlacement}),
        ...config,
        middleware: [
          offset({crossAxis: distance[0], mainAxis: distance[1]}),
          isAuto && autoPlacement({padding, alignment: placement.split("-")[1] as Alignment}),
          !isAuto && flips && flip({padding}),
          shift({padding}),
          arrowNode && arrow({element: arrowNode}),
          ...(config?.middleware ?? []),
        ],
      };
      update = () => {
        void computePosition(target, node, settings).then(
          ({x, y, placement: actual, middlewareData}) => {
            if (!live) return;
            setPosition({
              x,
              y,
              placement: actual,
              arrowX: middlewareData.arrow?.x,
              arrowY: middlewareData.arrow?.y,
            });
          },
        );
      };
      const stop = autoUpdate(target, node, () => update());
      return () => {
        live = false;
        update = () => {};
        stop();
      };
    },
  );

  const px = (value: number | undefined) => (value == null ? undefined : `${value}px`);
  const style = (): JSX.CSSProperties => {
    const at = position();
    const strategy = options.config()?.strategy ?? "absolute";
    // Invisible, not `display: none`, so that it can be measured.
    if (!at) return {position: strategy, top: "0", left: "0", visibility: "hidden"};
    return {position: strategy, top: px(at.y), left: px(at.x)};
  };
  const arrowStyle = (): JSX.CSSProperties => ({
    position: "absolute",
    top: px(position()?.arrowY),
    left: px(position()?.arrowX),
  });

  return {
    placement: () => position()?.placement,
    measured: () => position() !== undefined,
    style,
    arrowStyle,
    update: () => update(),
  };
}
