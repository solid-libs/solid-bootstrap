import {createSignal, flush, For, Show} from "solid-js";
import {describe, expect, test, vi} from "vitest";
import {userEvent} from "vitest/browser";
import {Carousel, ThemeProvider, type CarouselApi, type CarouselProps} from "../src/index.js";
import {$, exists, render, wait} from "./utils.js";

const click = (selector: string) => {
  $(selector).click();
  flush();
};
const items = () => [...document.querySelectorAll<HTMLElement>(".carousel-inner > *")];
const active = () => items().findIndex((item) => item.classList.contains("active"));
const settledAt = (index: number) =>
  expect
    .poll(() => items().map((item) => item.className))
    .toEqual(items().map((_, i) => (i === index ? "carousel-item active" : "carousel-item")));

function setup(props: Partial<CarouselProps> = {}, dir?: "rtl") {
  const onSelect = vi.fn();
  // A short animation, so that the tests do not wait for Bootstrap's 0.6 seconds.
  const page = render(() => (
    <ThemeProvider dir={dir}>
      <style>{".carousel-item { transition-duration: 0.15s !important }"}</style>
      <Carousel id="c" interval={null} onSelect={onSelect} {...props}>
        <Carousel.Item>one</Carousel.Item>
        <Carousel.Item>two</Carousel.Item>
        <Carousel.Item>three</Carousel.Item>
      </Carousel>
    </ThemeProvider>
  ));
  return {...page, onSelect};
}

describe("markup", () => {
  test("defaults", () => {
    setup({class: "mine"});
    expect($("#c").className.split(" ").sort()).toEqual(["carousel", "mine", "slide"]);
    expect(items().map((item) => item.className)).toEqual([
      "carousel-item active",
      "carousel-item",
      "carousel-item",
    ]);
    const indicators = [...document.querySelectorAll(".carousel-indicators > button")];
    expect(indicators.map((button) => button.getAttribute("aria-label"))).toEqual([
      "Slide 1",
      "Slide 2",
      "Slide 3",
    ]);
    expect(indicators.map((button) => button.className)).toEqual(["active", "", ""]);
    expect(indicators.map((button) => button.getAttribute("aria-current"))).toEqual([
      "true",
      null,
      null,
    ]);
    expect(indicators[0]?.hasAttribute("data-bs-target")).toBe(true);
    expect($("button.carousel-control-prev > .visually-hidden").textContent).toBe("Previous");
    expect($("button.carousel-control-next > .visually-hidden").textContent).toBe("Next");
    expect(exists(".carousel-control-prev > .carousel-control-prev-icon[aria-hidden]")).toBe(true);
  });

  test("options", () => {
    setup({
      fade: true,
      variant: "dark",
      slide: false,
      defaultActiveIndex: 1,
      indicatorLabels: ["a", "b", "c"],
      prevIcon: <i id="prev-icon" />,
      prevLabel: <b>Back</b>,
      nextLabel: null,
    });
    expect($("#c").className.split(" ").sort()).toEqual([
      "carousel",
      "carousel-dark",
      "carousel-fade",
    ]);
    expect(active()).toBe(1);
    expect($(".carousel-indicators > .active").getAttribute("aria-label")).toBe("b");
    expect(exists(".carousel-control-prev > #prev-icon")).toBe(true);
    expect(exists(".carousel-control-prev-icon")).toBe(false);
    expect($(".carousel-control-prev > .visually-hidden > b").textContent).toBe("Back");
    expect(exists(".carousel-control-next > .visually-hidden")).toBe(false);
  });

  test("without controls and indicators, and with other children", () => {
    render(() => (
      <Carousel controls={false} indicators={false} interval={null}>
        {null}
        {false}
        <Carousel.Item as="section" class="mine" id="first">
          <Carousel.Caption>caption</Carousel.Caption>
        </Carousel.Item>
        <Show when={false}>
          <Carousel.Item />
        </Show>
      </Carousel>
    ));
    expect(exists("button")).toBe(false);
    expect(items()).toHaveLength(1);
    expect($("section#first").className.split(" ").sort()).toEqual([
      "active",
      "carousel-item",
      "mine",
    ]);
    expect(exists("#first > div.carousel-caption")).toBe(true);
  });

  test("wrap={false} hides the control at each end", async () => {
    setup({wrap: false});
    expect(exists(".carousel-control-prev")).toBe(false);
    click(".carousel-control-next");
    await settledAt(1);
    expect(exists(".carousel-control-prev")).toBe(true);
    click(".carousel-control-next");
    await settledAt(2);
    expect(exists(".carousel-control-next")).toBe(false);
  });
});

describe("moving", () => {
  test("slides with Bootstrap's classes", async () => {
    const calls: string[] = [];
    const {onSelect} = setup({
      onSlide: (index, direction) => calls.push(`slide ${index} ${direction}`),
      onSlid: (index, direction) => calls.push(`slid ${index} ${direction}`),
    });
    click(".carousel-control-next");
    expect(onSelect).toHaveBeenLastCalledWith(1, expect.any(Event));
    await expect
      .poll(() => items().map((item) => item.className))
      .toEqual([
        "carousel-item active carousel-item-start",
        "carousel-item carousel-item-next carousel-item-start",
        "carousel-item",
      ]);
    expect(items().map((item) => item.getAnimations().length)).toEqual([1, 1, 0]);
    // Indicators do not wait.
    expect($(".carousel-indicators > .active").getAttribute("aria-label")).toBe("Slide 2");
    await settledAt(1);
    click(".carousel-control-prev");
    await expect
      .poll(() => items()[0]?.className)
      .toContain("carousel-item-prev carousel-item-end");
    await settledAt(0);
    // Wrapping round keeps the direction of the button.
    click(".carousel-control-prev");
    await settledAt(2);
    expect(onSelect).toHaveBeenLastCalledWith(2, expect.any(Event));
    expect(calls).toEqual([
      "slide 1 start",
      "slid 1 start",
      "slide 0 end",
      "slid 0 end",
      "slide 2 end",
      "slid 2 end",
    ]);
  });

  test("ignores clicks while it is moving, except on indicators", async () => {
    const {onSelect} = setup();
    click(".carousel-control-next");
    click(".carousel-control-next");
    expect(onSelect).toHaveBeenCalledOnce();
    click(".carousel-indicators > :nth-child(3)");
    expect(onSelect).toHaveBeenLastCalledWith(2, expect.any(Event));
    await settledAt(2);
  });

  test("without animation", () => {
    const onSlide = vi.fn();
    const onSlid = vi.fn();
    setup({slide: false, onSlide, onSlid});
    click(".carousel-control-prev");
    flush();
    expect(active()).toBe(2);
    expect(onSlide).toHaveBeenCalledExactlyOnceWith(2, "end");
    expect(onSlid).toHaveBeenCalledExactlyOnceWith(2, "end");
  });

  // Solid only warns about an effect that feeds itself after several rounds.
  test.each([true, false])("many moves in a row, slide %s", async (slide) => {
    let api!: CarouselApi;
    setup({slide, apiRef: (value) => (api = value)});
    for (let move = 1; move <= 12; move += 1) {
      api.next();
      await expect.poll(active, {interval: 10}).toBe(move % 3);
      await wait(20);
    }
  });

  test("fading", async () => {
    setup({fade: true});
    click(".carousel-control-next");
    await settledAt(1);
    expect(getComputedStyle(items()[1]!).opacity).toBe("1");
    expect(getComputedStyle(items()[0]!).display).toBe("none");
  });

  test("controlled", async () => {
    const [index, setIndex] = createSignal(0);
    const onSelect = vi.fn();
    render(() => (
      <Carousel activeIndex={index()} onSelect={onSelect} interval={null}>
        <For each={["a", "b", "c"]}>{(text) => <Carousel.Item>{text}</Carousel.Item>}</For>
      </Carousel>
    ));
    click(".carousel-control-next");
    await wait(50);
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(1, expect.any(Event));
    expect(items()[0]!.className).toBe("carousel-item active");
    setIndex(2);
    await settledAt(2);
  });

  test("items can come and go", async () => {
    const [names, setNames] = createSignal(["a", "b", "c"]);
    render(() => (
      <Carousel defaultActiveIndex={2} interval={null}>
        <For each={names()}>{(text) => <Carousel.Item>{text}</Carousel.Item>}</For>
      </Carousel>
    ));
    setNames(["a", "b"]);
    flush();
    await settledAt(1);
    expect(document.querySelectorAll(".carousel-indicators > *")).toHaveLength(2);
    setNames(["a", "b", "c", "d"]);
    await expect.poll(() => items().length).toBe(4);
  });

  test("apiRef", async () => {
    let api!: CarouselApi;
    const {onSelect} = setup({apiRef: (value) => (api = value)});
    api.prev();
    expect(onSelect).toHaveBeenLastCalledWith(2, undefined);
    await settledAt(2);
    api.next();
    await settledAt(0);
  });

  test("can be removed while moving", async () => {
    const onSlid = vi.fn();
    const {unmount} = setup({onSlid});
    click(".carousel-control-next");
    unmount();
    await wait(250);
    expect(onSlid).not.toHaveBeenCalled();
  });
});

describe("keyboard and touch", () => {
  const press = (key: string, target = $("#c")) => {
    target.dispatchEvent(new KeyboardEvent("keydown", {key, bubbles: true, cancelable: true}));
    flush();
  };

  test.each<[Partial<CarouselProps>, "rtl" | undefined, string, number | undefined]>([
    [{}, undefined, "ArrowRight", 2],
    [{}, undefined, "ArrowLeft", 0],
    [{}, "rtl", "ArrowLeft", 2],
    [{}, "rtl", "ArrowRight", 0],
    [{}, undefined, "ArrowUp", undefined],
    [{keyboard: false}, undefined, "ArrowRight", undefined],
    [{activeIndex: 2}, undefined, "ArrowRight", 0],
    [{activeIndex: 0}, undefined, "ArrowLeft", 2],
    [{activeIndex: 2, wrap: false}, undefined, "ArrowRight", undefined],
  ])("%o %s %s", (props, dir, key, expected) => {
    const onKeyDown = vi.fn();
    const {onSelect} = setup({activeIndex: 1, onKeyDown, ...props}, dir);
    press(key);
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(onSelect.mock.calls.map(([index]) => index as number)).toEqual(
      expected === undefined ? [] : [expected],
    );
  });

  test("arrow keys in a text field stay there", () => {
    const onSelect = vi.fn();
    render(() => (
      <Carousel interval={null} onSelect={onSelect}>
        <Carousel.Item>
          <input id="field" />
        </Carousel.Item>
        <Carousel.Item />
      </Carousel>
    ));
    press("ArrowRight", $("#field"));
    expect(onSelect).not.toHaveBeenCalled();
  });

  // Firefox and WebKit on the desktop have no TouchEvent constructor.
  const touch = (type: string, x?: number) => {
    const event = Object.assign(new Event(type, {bubbles: true}), {
      touches: x === undefined ? [] : [{clientX: x}],
    });
    $("#c").dispatchEvent(event);
    flush();
  };

  test.each<[Partial<CarouselProps>, "rtl" | undefined, number, number | undefined]>([
    [{}, undefined, -100, 2],
    [{}, undefined, 100, 0],
    [{}, "rtl", 100, 2],
    [{}, undefined, -30, undefined],
    [{touch: false}, undefined, -100, undefined],
  ])("swipe %o %s by %i", (props, dir, distance, expected) => {
    const handlers = {onTouchStart: vi.fn(), onTouchMove: vi.fn(), onTouchEnd: vi.fn()};
    const {onSelect} = setup({activeIndex: 1, ...handlers, ...props}, dir);
    touch("touchstart", 200);
    touch("touchmove", 200 + distance);
    touch("touchend");
    expect(onSelect.mock.calls.map(([index]) => index as number)).toEqual(
      expected === undefined ? [] : [expected],
    );
    for (const handler of Object.values(handlers)) expect(handler).toHaveBeenCalledOnce();
  });
});

describe("timer", () => {
  test("moves on, and round again", async () => {
    const {onSelect} = setup({interval: 60, slide: false});
    await expect.poll(() => onSelect.mock.calls.length).toBeGreaterThanOrEqual(3);
    expect(onSelect.mock.calls.slice(0, 3)).toEqual([
      [1, undefined],
      [2, undefined],
      [0, undefined],
    ]);
  });

  test("an item can have its own interval", async () => {
    const onSelect = vi.fn();
    render(() => (
      <Carousel interval={60_000} slide={false} onSelect={onSelect}>
        <Carousel.Item interval={50}>one</Carousel.Item>
        <Carousel.Item>two</Carousel.Item>
      </Carousel>
    ));
    await expect.poll(() => onSelect.mock.calls).toEqual([[1, undefined]]);
    await wait(150);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  test.each<[CarouselProps["pause"], boolean]>([
    [undefined, true],
    [false, false],
  ])("pause %s under the mouse", async (pause, pauses) => {
    const {onSelect} = setup({interval: 300, slide: false, pause});
    await userEvent.hover($("#c"));
    onSelect.mockClear();
    await wait(450);
    expect(onSelect.mock.calls.length > 0).toBe(!pauses);
    await userEvent.unhover($("#c"));
    onSelect.mockClear();
    await expect.poll(() => onSelect.mock.calls.length).toBeGreaterThan(0);
  });

  test("stops when removed, hidden or left with one item", async () => {
    const onSelect = vi.fn();
    render(() => (
      <>
        <div style={{display: "none"}}>
          <Carousel interval={30} onSelect={onSelect}>
            <Carousel.Item />
            <Carousel.Item />
          </Carousel>
        </div>
        <Carousel interval={30} onSelect={onSelect}>
          <Carousel.Item />
        </Carousel>
      </>
    ));
    const {unmount} = setup({interval: 30, onSelect});
    unmount();
    await wait(150);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
