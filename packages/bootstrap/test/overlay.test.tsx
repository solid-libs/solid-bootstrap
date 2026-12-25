import {createSignal, flush, Show} from "solid-js";
import {describe, expect, test, vi} from "vitest";
import {userEvent} from "vitest/browser";
import {
  Overlay,
  OverlayTrigger,
  Popover,
  ThemeProvider,
  Tooltip,
  type OverlayTriggerProps,
} from "../src/index.js";
import {$, exists, gone, render, shown, wait} from "./utils.js";

const setup = (props: Partial<OverlayTriggerProps> = {}) =>
  render(() => (
    <div style={{padding: "200px"}}>
      <OverlayTrigger overlay={<Tooltip id="tip">tip</Tooltip>} {...props}>
        <button id="b" style={{width: "120px"}}>
          <span id="label">button</span>
        </button>
      </OverlayTrigger>
      <button id="other">other</button>
    </div>
  ));

const box = (selector: string) => $(selector).getBoundingClientRect();

describe("Tooltip and Popover", () => {
  test("markup without an Overlay", () => {
    render(() => (
      <>
        <Tooltip id="t" placement="left">
          x
        </Tooltip>
        <Popover id="p">
          <Popover.Header>h</Popover.Header>
          <Popover.Body>b</Popover.Body>
        </Popover>
        <ThemeProvider dir="rtl">
          <Tooltip id="r" placement="left" />
        </ThemeProvider>
      </>
    ));
    expect($("#t").className).toBe("tooltip bs-tooltip-start");
    expect($("#t").getAttribute("x-placement")).toBe("left");
    expect($("#t").getAttribute("role")).toBe("tooltip");
    expect([...$("#t").children].map((child) => child.className)).toEqual([
      "tooltip-arrow",
      "tooltip-inner",
    ]);
    expect($("#p").className).toBe("popover bs-popover-end");
    expect([...$("#p").children].map((child) => child.className)).toEqual([
      "popover-arrow",
      "popover-header",
      "popover-body",
    ]);
    expect($("#r").className).toBe("tooltip bs-tooltip-end");
  });
});

describe("positioning", () => {
  test.each(["top", "bottom", "left", "right"] as const)(
    "%s, with the arrow centred",
    async (placement) => {
      setup({placement, trigger: "click"});
      await userEvent.click($("#b"));
      await shown(".tooltip");
      const tip = box(".tooltip");
      const target = box("#b");
      const arrow = box(".tooltip-arrow");
      const gap = {
        top: target.top - tip.bottom,
        bottom: tip.top - target.bottom,
        left: target.left - tip.right,
        right: tip.left - target.right,
      }[placement];
      expect(gap).toBeGreaterThan(5);
      expect(gap).toBeLessThan(7);
      const vertical = placement === "top" || placement === "bottom";
      const centre = (rect: DOMRect) =>
        vertical ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
      expect(Math.abs(centre(arrow) - centre(target))).toBeLessThan(1.5);
    },
  );
  test("flip changes the class, and follows scrolling", async () => {
    render(() => (
      <div style={{padding: "2px 200px 2000px"}}>
        <OverlayTrigger show flip placement="top" overlay={<Tooltip id="tip">tip</Tooltip>}>
          <button id="b">b</button>
        </OverlayTrigger>
      </div>
    ));
    await shown(".tooltip");
    expect($("#tip").classList).toContain("bs-tooltip-bottom");
    window.scrollTo(0, 1);
    await expect.poll(() => Math.round(box("#tip").top - box("#b").bottom)).toBe(6);
    window.scrollTo(0, 0);
  });
  test("offset, auto placement and floatingConfig", async () => {
    setup({show: true, offset: [10, 30], placement: "bottom", floatingConfig: {strategy: "fixed"}});
    await shown(".tooltip");
    expect(Math.round(box("#tip").top - box("#b").bottom)).toBe(30);
    expect($("#tip").style.position).toBe("fixed");
  });
  test("auto picks a real side", async () => {
    setup({show: true, placement: "auto"});
    await shown(".tooltip");
    expect($("#tip").className).toMatch(/bs-tooltip-(top|bottom|start|end)/);
  });
});

describe("OverlayTrigger", () => {
  test("hover, moving within the trigger, and aria-describedby", async () => {
    const onToggle = vi.fn();
    setup({onToggle});
    expect($("#b").hasAttribute("aria-describedby")).toBe(false);
    await userEvent.hover($("#b"));
    await userEvent.hover($("#label"));
    await shown(".tooltip");
    expect($("#b").getAttribute("aria-describedby")).toBe("tip");
    await userEvent.hover($("#other"));
    await gone(".tooltip");
    expect($("#b").hasAttribute("aria-describedby")).toBe(false);
    expect(onToggle.mock.calls).toEqual([[true], [false]]);
  });
  test("keyboard focus", async () => {
    setup();
    $("#b").focus();
    await shown(".tooltip");
    $("#b").blur();
    await gone(".tooltip");
  });
  test("click keeps the child's own handler", async () => {
    const onClick = vi.fn();
    render(() => (
      <OverlayTrigger trigger="click" overlay={<Popover>x</Popover>}>
        <button id="b" onClick={onClick} />
      </OverlayTrigger>
    ));
    await userEvent.click($("#b"));
    await shown(".popover");
    expect($("#b").getAttribute("aria-describedby")).toBe($(".popover").id);
    await userEvent.click($("#b"));
    await gone(".popover");
    expect(onClick).toHaveBeenCalledTimes(2);
  });
  test("delay, cancelled by leaving", async () => {
    const onToggle = vi.fn();
    setup({delay: {show: 500, hide: 0}, onToggle});
    // Sent directly, because moving the real mouse can take longer than the delay on a busy machine.
    $("#b").dispatchEvent(new MouseEvent("mouseenter"));
    await wait(30);
    expect(exists(".tooltip")).toBe(false);
    $("#b").dispatchEvent(new MouseEvent("mouseleave"));
    await wait(600);
    expect(onToggle).not.toHaveBeenCalled();
    await userEvent.hover($("#b"));
    await shown(".tooltip");
  });
  test("controlled, and defaultShow", async () => {
    const onToggle = vi.fn();
    const controlled = setup({show: true, trigger: "click", onToggle});
    await shown(".tooltip");
    await userEvent.click($("#b"));
    await wait(250);
    expect(exists(".tooltip.show")).toBe(true);
    expect(onToggle.mock.calls).toEqual([[false]]);
    controlled.unmount();
    setup({defaultShow: true, trigger: "click"});
    await shown(".tooltip");
    await userEvent.click($("#b"));
    await gone(".tooltip");
  });
  test("transition callbacks, and transition={false}", async () => {
    const log: string[] = [];
    const names = ["onEnter", "onEntering", "onEntered", "onExit", "onExiting", "onExited"];
    const callbacks = Object.fromEntries(names.map((name) => [name, () => void log.push(name)]));
    const first = setup({trigger: "click", ...callbacks});
    await userEvent.click($("#b"));
    await expect.poll(() => log.length).toBe(3);
    await userEvent.click($("#b"));
    await expect.poll(() => log).toEqual(names);
    first.unmount();
    setup({trigger: "click", transition: false});
    await userEvent.click($("#b"));
    await shown(".tooltip");
    expect($("#tip").classList).not.toContain("fade");
  });
  test("rootClose: outside click, trigger click and Escape", async () => {
    const onToggle = vi.fn();
    setup({
      trigger: "click",
      rootClose: true,
      onToggle,
      get overlay() {
        return <Popover id="p">text</Popover>;
      },
    });
    await userEvent.click($("#b"));
    await shown(".popover");
    await userEvent.click($("#p"));
    await userEvent.click($("#other"));
    await gone(".popover");
    await userEvent.click($("#b"));
    await shown(".popover");
    await userEvent.click($("#b"));
    await gone(".popover");
    await userEvent.click($("#b"));
    await shown(".popover");
    await userEvent.keyboard("{Escape}");
    await gone(".popover");
    expect(onToggle.mock.calls.flat()).toEqual([true, false, true, false, true, false]);
  });
  test("without rootClose an outside click is ignored", async () => {
    setup({trigger: "click"});
    await userEvent.click($("#b"));
    await userEvent.click($("#other"));
    await wait(250);
    expect(exists(".tooltip.show")).toBe(true);
  });
  test("rootClose ignores a click on content that is then replaced", async () => {
    const Replaced = () => {
      const [done, setDone] = createSignal(false);
      return (
        <Show when={!done()} fallback={<i id="after">after</i>}>
          <button id="before" onClick={() => setDone(true)} />
        </Show>
      );
    };
    setup({
      trigger: "click",
      rootClose: true,
      overlay: () => null,
    }).unmount();
    render(() => (
      <OverlayTrigger
        trigger="click"
        rootClose
        overlay={
          <Popover>
            <Replaced />
          </Popover>
        }
      >
        <button id="b" />
      </OverlayTrigger>
    ));
    await userEvent.click($("#b"));
    await shown(".popover");
    await userEvent.click($("#before"));
    await wait(250);
    expect(exists(".popover.show #after")).toBe(true);
  });
  test("render functions for the trigger and the overlay", async () => {
    render(() => (
      <OverlayTrigger
        trigger="click"
        placement="bottom"
        overlay={(props) => (
          <div id="custom" ref={props.ref} class={["mine", props.class]} style={props.style}>
            {props.placement}
          </div>
        )}
      >
        {(props) => (
          <p>
            text <button id="b" ref={props.ref} />
          </p>
        )}
      </OverlayTrigger>
    ));
    await userEvent.click($("#b"));
    await shown("#custom");
    expect($("#custom").textContent).toBe("bottom");
    expect($("#custom").className).toBe("mine fade show");
    await userEvent.click($("#b"));
    await gone("#custom");
  });
});

describe("Overlay", () => {
  test("function target, ref and container", async () => {
    const [show, setShow] = createSignal(false);
    let target: HTMLElement | undefined;
    const container = document.createElement("section");
    document.body.append(container);
    const ref = vi.fn();
    render(() => (
      <>
        <button ref={(node) => (target = node)}>t</button>
        <Overlay show={show()} target={() => target} container={() => container} ref={ref}>
          <Popover id="p">x</Popover>
        </Overlay>
      </>
    ));
    setShow(true);
    flush();
    await shown("section > #p");
    expect(ref).toHaveBeenCalledExactlyOnceWith($("#p"));
    container.remove();
  });
  test("stays invisible without a target", async () => {
    render(() => (
      <Overlay show target={null}>
        <Popover id="p">x</Popover>
      </Overlay>
    ));
    await wait(50);
    expect(getComputedStyle($("#p")).visibility).toBe("hidden");
  });
});
