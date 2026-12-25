import {
  children,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  omit,
  onCleanup,
  onFlush,
  Show,
  untrack,
  useContext,
} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {createBsComponent} from "./internal/createBsComponent.jsx";
import {createControllable} from "./internal/createControllable.js";
import {createLatest} from "./internal/createLatest.js";
import {transitionsEnded} from "./internal/createTransition.js";
import {callHandler} from "./internal/events.js";
import {useBootstrapPrefix, useIsRTL} from "./ThemeProvider.jsx";
import type {BsProps, Element, LiteralUnion, PolymorphicProps} from "./types.js";

type HandlerEvent<E extends Event> = Parameters<JSX.EventHandler<HTMLElement, E>>[0];
type Handler<E extends Event> = JSX.EventHandlerUnion<HTMLElement, E>;

/** The way the items move, in Bootstrap's terms: `start` when going to the next one. */
export type CarouselDirection = "start" | "end";

/** For moving a Carousel from outside. Both do nothing while it is sliding. */
export interface CarouselApi {
  next: () => void;
  prev: () => void;
}

export interface CarouselOwnProps extends BsProps {
  activeIndex?: number;
  defaultActiveIndex?: number;
  /** Called with the requested index. The event is missing when the timer or `apiRef` asks. */
  onSelect?: (index: number, event?: Event) => void;
  /** Called when a move starts. */
  onSlide?: (index: number, direction: CarouselDirection) => void;
  /** Called when a move ends. */
  onSlid?: (index: number, direction: CarouselDirection) => void;
  /** Animate the moves. Defaults to true. */
  slide?: boolean;
  /** Fade instead of sliding. */
  fade?: boolean;
  /** Previous and next buttons. Defaults to true. */
  controls?: boolean;
  /** Defaults to true. */
  indicators?: boolean;
  /** Defaults to `Slide 1` and so on. */
  indicatorLabels?: string[];
  /** Milliseconds between moves, or `null` to stay put. Defaults to 5000. */
  interval?: number | null;
  /** Move with the left and right arrow keys. Defaults to true. */
  keyboard?: boolean;
  /** Defaults to pausing while the mouse is over it. */
  pause?: "hover" | false;
  /** Go from the last item to the first. Defaults to true. */
  wrap?: boolean;
  /** Move by swiping. Defaults to true. */
  touch?: boolean;
  prevIcon?: Element;
  /** For screen readers. Defaults to `Previous`. */
  prevLabel?: Element;
  nextIcon?: Element;
  /** For screen readers. Defaults to `Next`. */
  nextLabel?: Element;
  /** `dark` for dark controls on light images. */
  variant?: LiteralUnion<"dark">;
  apiRef?: (api: CarouselApi) => void;
  /** `Carousel.Item`s. */
  children?: Element;
  ref?: JSX.Ref<HTMLElement>;
  onKeyDown?: Handler<KeyboardEvent>;
  onPointerEnter?: Handler<PointerEvent>;
  onPointerLeave?: Handler<PointerEvent>;
  onTouchStart?: Handler<TouchEvent>;
  onTouchMove?: Handler<TouchEvent>;
  onTouchEnd?: Handler<TouchEvent>;
  onTouchCancel?: Handler<TouchEvent>;
}
export type CarouselProps<T extends ValidComponent = "div"> = PolymorphicProps<T, CarouselOwnProps>;

export interface CarouselItemOwnProps extends BsProps {
  /** Overrides the Carousel's `interval` while this item is showing. */
  interval?: number;
}
export type CarouselItemProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  CarouselItemOwnProps
>;

type Step = "next" | "prev";
const DIRECTIONS: Record<Step, CarouselDirection> = {next: "start", prev: "end"};
const SWIPE_DISTANCE = 40;
const ITEM = Symbol("Carousel.Item");

/** True while a Carousel is reading its children. */
const CarouselContext = createContext(false);

function CarouselRoot<T extends ValidComponent = "div">(props: CarouselProps<T>) {
  return (
    <CarouselContext value={true}>
      <CarouselLayout {...(props as CarouselProps<ValidComponent>)} />
    </CarouselContext>
  );
}

function CarouselLayout(props: CarouselProps<ValidComponent>) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "carousel");
  const isRTL = useIsRTL();
  const Tag = dynamic<ValidComponent>(() => props.as ?? "div");
  const resolved = children(() => props.children);
  const items = createMemo(() =>
    resolved
      .toArray()
      .filter(isItem)
      .map((child) => child[ITEM]),
  );
  const [root, setRoot] = createSignal<HTMLElement>();
  const [inner, setInner] = createSignal<HTMLElement>();

  const [requested, setRequested] = createControllable<number, [Event | undefined]>(
    () => props.activeIndex,
    () => props.defaultActiveIndex ?? 0,
    () => props.onSelect,
  );
  // Items may be removed, so never point past the last one.
  const target = createMemo(() => Math.max(0, Math.min(requested(), items().length - 1)));
  const [settled, setSettled] = createSignal(untrack(target));
  const [move, setMove] = createSignal<{to: number; step: Step; started: boolean}>();
  /** The item showing, or sliding into view. */
  const current = () => move()?.to ?? settled();

  // Known when a control or key asked for the move. Otherwise the two indexes decide.
  let asked: {to: number; step: Step} | undefined;
  const go = (step: Step, event?: Event) => {
    if (move()) return;
    const count = items().length;
    let to = settled() + (step === "next" ? 1 : -1);
    if (to < 0 || to >= count) {
      if (props.wrap === false || !count) return;
      to = (to + count) % count;
    }
    if (to === settled()) return;
    asked = {to, step};
    setRequested(to, event);
  };
  const next = (event?: Event) => go("next", event);
  const prev = (event?: Event) => go("prev", event);

  let disposed = false;
  onCleanup(() => {
    disposed = true;
  });
  const latest = createLatest(() => ({
    to: target(),
    list: inner(),
    animated: props.slide !== false,
    onSlide: props.onSlide,
    onSlid: props.onSlid,
  }));
  // These steps are not reactive, because an effect must not depend on what it writes. `settled` and
  // `move` publish them for rendering.
  let at = untrack(settled);
  let moving = false;
  const catchUp = () => {
    const {to, list, animated, onSlide, onSlid} = latest();
    if (moving || to === at || !list) return;
    const step = asked?.to === to ? asked.step : to > at ? "next" : "prev";
    asked = undefined;
    const direction = DIRECTIONS[step];
    const [incoming, outgoing] = [list.children[to], list.children[at]];
    at = to;
    if (!animated || !outgoing) {
      setSettled(to);
      onSlide?.(to, direction);
      onSlid?.(to, direction);
      return;
    }

    moving = true;
    setMove({to, step, started: false});
    onSlide?.(to, direction);
    onFlush(() => {
      if (disposed) return;
      // Make the browser place the new item beside the old one before both move.
      void list.offsetWidth;
      setMove({to, step, started: true});
      onFlush(() => {
        void transitionsEnded([incoming, outgoing]).then(() => {
          if (disposed) return;
          moving = false;
          setSettled(to);
          setMove(undefined);
          latest().onSlid?.(to, direction);
          // Another item may have been asked for in the meantime.
          catchUp();
        });
      });
    });
  };
  createEffect(
    () => [target(), inner()],
    () => {
      catchUp();
    },
  );

  const [hovered, setHovered] = createSignal(false);
  const [touched, setTouched] = createSignal(false);
  const interval = () => {
    const usual = props.interval === undefined ? 5000 : props.interval;
    return usual === null ? null : (items()[current()]?.interval ?? usual);
  };
  const advance = () => {
    if (!document.hidden && root()?.checkVisibility()) next();
  };
  createEffect(
    () => {
      const paused = props.pause !== false && (hovered() || touched());
      return {delay: paused || move() ? null : interval(), item: settled()};
    },
    ({delay}) => {
      if (delay === null) return;
      const timer = setInterval(advance, delay);
      return () => clearInterval(timer);
    },
  );

  createEffect(
    () => props.apiRef,
    (apiRef) => {
      apiRef?.({next: () => next(), prev: () => prev()});
    },
  );

  const onKeyDown = (event: HandlerEvent<KeyboardEvent>) => {
    callHandler(props.onKeyDown, event);
    const {key} = event;
    if (props.keyboard === false || event.defaultPrevented) return;
    if (key !== "ArrowLeft" && key !== "ArrowRight") return;
    if (event.target.closest("input, textarea, select, [contenteditable]")) return;
    event.preventDefault();
    go((key === "ArrowRight") !== isRTL() ? "next" : "prev", event);
  };

  let startX = 0;
  let deltaX = 0;
  let resume: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(resume));
  const release = () => {
    clearTimeout(resume);
    // Give the reader a full turn after the finger lifts.
    resume = setTimeout(() => setTouched(false), interval() ?? 0);
  };
  const touchHandlers = {
    onTouchStart: (event: HandlerEvent<TouchEvent>) => {
      callHandler(props.onTouchStart, event);
      clearTimeout(resume);
      startX = event.touches[0]?.clientX ?? 0;
      deltaX = 0;
      setTouched(true);
    },
    onTouchMove: (event: HandlerEvent<TouchEvent>) => {
      callHandler(props.onTouchMove, event);
      const [touch, ...others] = event.touches;
      deltaX = touch && !others.length ? touch.clientX - startX : 0;
    },
    onTouchEnd: (event: HandlerEvent<TouchEvent>) => {
      callHandler(props.onTouchEnd, event);
      if (props.touch !== false && Math.abs(deltaX) > SWIPE_DISTANCE) {
        go(deltaX < 0 !== isRTL() ? "next" : "prev", event);
      }
      deltaX = 0;
      release();
    },
    onTouchCancel: (event: HandlerEvent<TouchEvent>) => {
      callHandler(props.onTouchCancel, event);
      release();
    },
  };

  const itemClass = (index: number): JSX.ClassValue => {
    const now = move();
    const leaving = index === settled();
    const entering = index === now?.to;
    return [
      {active: leaving},
      entering && `${prefix()}-item-${now.step}`,
      now?.started && (leaving || entering) && `${prefix()}-item-${DIRECTIONS[now.step]}`,
    ];
  };

  const rest = omit(
    props,
    "as",
    "bsPrefix",
    "class",
    "activeIndex",
    "defaultActiveIndex",
    "onSelect",
    "onSlide",
    "onSlid",
    "slide",
    "fade",
    "controls",
    "indicators",
    "indicatorLabels",
    "interval",
    "keyboard",
    "pause",
    "wrap",
    "touch",
    "prevIcon",
    "prevLabel",
    "nextIcon",
    "nextLabel",
    "variant",
    "apiRef",
    "children",
    "ref",
    "onKeyDown",
    "onPointerEnter",
    "onPointerLeave",
    "onTouchStart",
    "onTouchMove",
    "onTouchEnd",
    "onTouchCancel",
  );

  return (
    <Tag
      {...rest}
      {...touchHandlers}
      ref={[setRoot, props.ref]}
      onKeyDown={onKeyDown}
      onPointerEnter={(event: HandlerEvent<PointerEvent>) => {
        callHandler(props.onPointerEnter, event);
        // A finger "enters" too, but may never leave.
        if (event.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={(event: HandlerEvent<PointerEvent>) => {
        callHandler(props.onPointerLeave, event);
        setHovered(false);
      }}
      class={[
        props.class,
        prefix(),
        {slide: props.slide !== false, [`${prefix()}-fade`]: !!props.fade},
        props.variant && `${prefix()}-${props.variant}`,
      ]}
    >
      <Show when={props.indicators ?? true}>
        <div class={[`${prefix()}-indicators`]}>
          <For each={items()}>
            {(_, index) => (
              <button
                type="button"
                // Bootstrap's CSS looks for this attribute.
                data-bs-target=""
                aria-label={props.indicatorLabels?.[index()] ?? `Slide ${index() + 1}`}
                aria-current={index() === current() ? "true" : undefined}
                class={{active: index() === current()}}
                onClick={(event) => setRequested(index(), event)}
              />
            )}
          </For>
        </div>
      </Show>
      <div ref={setInner} class={[`${prefix()}-inner`]}>
        <For each={items()}>
          {(item, index) => <CarouselItemBox {...item} stateClass={itemClass(index())} />}
        </For>
      </div>
      <Show when={props.controls ?? true}>
        <Show when={props.wrap !== false || current() > 0}>
          <Control
            class={[`${prefix()}-control-prev`]}
            icon={
              props.prevIcon ?? (
                <span aria-hidden="true" class={[`${prefix()}-control-prev-icon`]} />
              )
            }
            label={props.prevLabel}
            defaultLabel="Previous"
            onClick={prev}
          />
        </Show>
        <Show when={props.wrap !== false || current() < items().length - 1}>
          <Control
            class={[`${prefix()}-control-next`]}
            icon={
              props.nextIcon ?? (
                <span aria-hidden="true" class={[`${prefix()}-control-next-icon`]} />
              )
            }
            label={props.nextLabel}
            defaultLabel="Next"
            onClick={next}
          />
        </Show>
      </Show>
    </Tag>
  );
}

function Control(props: {
  class: JSX.ClassValue;
  icon: Element;
  label: Element;
  defaultLabel: string;
  onClick: (event: Event) => void;
}) {
  // Read once: each read of a JSX prop creates new elements.
  const label = children(() => {
    const given = props.label;
    return given === undefined ? props.defaultLabel : given;
  });
  return (
    <button type="button" class={props.class} onClick={(event) => props.onClick(event)}>
      {props.icon}
      <Show when={label() != null}>
        <span class="visually-hidden">{label()}</span>
      </Show>
    </button>
  );
}

interface ItemDefinition {
  [ITEM]: CarouselItemProps<ValidComponent>;
}
const isItem = (child: unknown): child is ItemDefinition =>
  typeof child === "object" && child !== null && ITEM in child;

function CarouselItemBox(props: CarouselItemProps<ValidComponent> & {stateClass: JSX.ClassValue}) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "carousel-item");
  const Tag = dynamic<ValidComponent>(() => props.as ?? "div");
  const rest = omit(props, "as", "bsPrefix", "class", "interval", "stateClass");
  return <Tag {...rest} class={[props.class, prefix(), props.stateClass]} />;
}

/** Describes one item to the Carousel, which renders it. */
export function CarouselItem<T extends ValidComponent = "div">(
  props: CarouselItemProps<T>,
): Element {
  if (!useContext(CarouselContext)) {
    throw new Error("solid-bootstrap: <Carousel.Item> must be a child of <Carousel>.");
  }
  return {[ITEM]: props} as unknown as Element;
}

export const CarouselCaption = createBsComponent("carousel-caption");

export const Carousel = Object.assign(CarouselRoot, {
  Caption: CarouselCaption,
  Item: CarouselItem,
});
