import {createSignal, flush} from "solid-js";
import {describe, expect, test, vi} from "vitest";
import {userEvent} from "vitest/browser";
import {Button, CloseButton, Fade, Modal, ThemeProvider} from "../src/index.js";
import {createControllable} from "../src/internal/createControllable.js";
import {$, render, wait} from "./utils.js";

describe("Button", () => {
  test("renders a button by default", () => {
    render(() => <Button id="b">x</Button>);
    expect($("#b").outerHTML).toBe(
      '<button id="b" type="button" class="btn btn-primary">x</button>',
    );
  });
  test("type, variant, size, active, disabled, class", () => {
    render(() => (
      <Button
        id="b"
        type="submit"
        variant="danger"
        size="lg"
        active
        disabled
        class={["a", {b: true}]}
      >
        x
      </Button>
    ));
    expect($("#b").getAttribute("type")).toBe("submit");
    expect([...$("#b").classList].sort()).toEqual([
      "a",
      "active",
      "b",
      "btn",
      "btn-danger",
      "btn-lg",
    ]);
    expect($("#b").matches(":disabled")).toBe(true);
  });
  test("an empty variant adds no class, undefined uses the default", () => {
    render(() => (
      <>
        <Button id="a" variant="" />
        <Button id="b" variant={undefined} />
      </>
    ));
    expect($("#a").className).toBe("btn");
    expect($("#b").className).toBe("btn btn-primary");
  });
  test("href renders a link", async () => {
    const onClick = vi.fn((event: Event) => event.preventDefault());
    render(() => (
      <Button as="a" id="b" href="/url" target="_blank" onClick={onClick}>
        x
      </Button>
    ));
    expect($("#b").tagName).toBe("A");
    expect($("#b").getAttribute("href")).toBe("/url");
    expect($("#b").getAttribute("role")).toBe("button");
    expect($("#b").getAttribute("target")).toBe("_blank");
    expect($("#b").hasAttribute("type")).toBe(false);
    $("#b").focus();
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledOnce();
  });
  test("a disabled link cannot be used", () => {
    const onClick = vi.fn();
    render(() => (
      <Button id="b" href="/url" disabled onClick={onClick}>
        x
      </Button>
    ));
    $("#b").click();
    expect(onClick).not.toHaveBeenCalled();
    expect($("#b").classList).toContain("disabled");
    expect($("#b").getAttribute("aria-disabled")).toBe("true");
    expect($("#b").hasAttribute("href")).toBe(false);
  });
  test("href can come and go", () => {
    const [href, setHref] = createSignal<string>();
    render(() => (
      <Button class="target" href={href()}>
        x
      </Button>
    ));
    expect($(".target").tagName).toBe("BUTTON");
    setHref("/x");
    flush();
    expect($(".target").tagName).toBe("A");
  });
  test("as: element with a ref, and component", () => {
    let ref: HTMLSpanElement | undefined;
    const Custom = (props: {to: string; class?: unknown}) => <i data-to={props.to}>custom</i>;
    render(() => (
      <>
        <Button as="span" ref={(node) => (ref = node)}>
          x
        </Button>
        <Button as={Custom} to="/there" />
      </>
    ));
    expect(ref?.tagName).toBe("SPAN");
    expect(ref?.getAttribute("role")).toBe("button");
    expect(ref?.tabIndex).toBe(0);
    expect($("[data-to]").dataset.to).toBe("/there");
  });
  test("props stay reactive", () => {
    const [active, setActive] = createSignal(false);
    render(() => <Button id="b" active={active()} disabled={active()} />);
    setActive(true);
    flush();
    expect($("#b").classList).toContain("active");
    expect($("#b").matches(":disabled")).toBe(true);
  });
});

test("CloseButton", () => {
  render(() => (
    <>
      <CloseButton id="a" class="mine" />
      <CloseButton id="b" variant="white" aria-label="Dismiss" />
    </>
  ));
  expect($("#a").className).toBe("btn-close mine");
  expect($("#a").getAttribute("aria-label")).toBe("Close");
  expect($("#b").className).toBe("btn-close btn-close-white");
  expect($("#b").getAttribute("aria-label")).toBe("Dismiss");
});

test("ThemeProvider prefixes, overridden by bsPrefix", () => {
  render(() => (
    <ThemeProvider prefixes={{btn: "my-btn", "modal-body": "global"}}>
      <Button id="a">x</Button>
      <Modal.Body id="b" />
      <Modal.Body id="c" bsPrefix="local" />
    </ThemeProvider>
  ));
  expect($("#a").className).toBe("my-btn my-btn-primary");
  expect($("#b").className).toBe("global");
  expect($("#c").className).toBe("local");
});

describe("createControllable", () => {
  test("keeps its own value, or defers to the parent", () => {
    const onChange = vi.fn();
    const [value, setValue] = createSignal<string>();
    let state!: ReturnType<typeof createControllable<string>>;
    render(() => {
      state = createControllable<string>(
        value,
        () => "a",
        () => onChange,
      );
      return null;
    });
    const [current, set] = state;
    set("b");
    flush();
    expect(current()).toBe("b");
    setValue("parent");
    flush();
    set("c");
    flush();
    expect(current()).toBe("parent");
    expect(onChange.mock.calls).toEqual([["b"], ["c"]]);
  });
});

describe("Fade", () => {
  const callbacks = () => {
    const log: string[] = [];
    const add = (name: string) => (node: HTMLElement) =>
      void log.push(`${name}:${node.classList.contains("show")}`);
    return {
      log,
      props: {
        onEnter: add("enter"),
        onEntering: add("entering"),
        onEntered: add("entered"),
        onExit: add("exit"),
        onExiting: add("exiting"),
        onExited: add("exited"),
      },
    };
  };

  test("fades a child element in and out", async () => {
    const [show, setShow] = createSignal(false);
    const {log, props} = callbacks();
    render(() => (
      <Fade in={show()} {...props}>
        <div id="f">x</div>
      </Fade>
    ));
    expect($("#f").className).toBe("fade");
    setShow(true);
    await expect.poll(() => log).toEqual(["enter:false", "entering:true", "entered:true"]);
    expect(getComputedStyle($("#f")).opacity).toBe("1");
    log.length = 0;
    setShow(false);
    await expect.poll(() => log).toEqual(["exit:true", "exiting:false", "exited:false"]);
    expect(getComputedStyle($("#f")).opacity).toBe("0");
  });
  test("waits for the CSS transition", async () => {
    const [show, setShow] = createSignal(false);
    const onEntered = vi.fn();
    render(() => (
      <Fade in={show()} onEntered={onEntered}>
        <div id="f" style={{"transition-duration": "400ms"}} />
      </Fade>
    ));
    setShow(true);
    await wait(150);
    expect(onEntered).not.toHaveBeenCalled();
    await expect.poll(() => onEntered.mock.calls.length).toBe(1);
  });
  test("an interrupted transition reports only its end", async () => {
    const [show, setShow] = createSignal(false);
    const {log, props} = callbacks();
    render(() => (
      <Fade in={show()} {...props}>
        <div id="f" />
      </Fade>
    ));
    setShow(true);
    flush();
    await wait(30);
    setShow(false);
    await expect.poll(() => log.at(-1)).toBe("exited:false");
    await wait(250);
    expect(log.map((entry) => entry.split(":")[0])).toEqual([
      "enter",
      "entering",
      "exit",
      "exiting",
      "exited",
    ]);
  });
  test("shown on first render: no transition unless appear", async () => {
    const plain = callbacks();
    const appear = callbacks();
    render(() => (
      <>
        <Fade in {...plain.props}>
          <div id="a" />
        </Fade>
        <Fade in appear {...appear.props}>
          <div id="b" />
        </Fade>
      </>
    ));
    expect($("#a").className).toBe("fade show");
    await expect.poll(() => appear.log.at(-1)).toBe("entered:true");
    expect(plain.log).toEqual([]);
  });
  test("mountOnEnter, unmountOnExit and a function child", async () => {
    const [show, setShow] = createSignal(false);
    render(() => (
      <Fade in={show()} mountOnEnter unmountOnExit>
        {(fade) => <div id="f" class={["mine", fade.class]} />}
      </Fade>
    ));
    expect(document.querySelector("#f")).toBeNull();
    setShow(true);
    await expect.poll(() => document.querySelector("#f")?.className).toBe("mine fade show");
    setShow(false);
    await expect.poll(() => document.querySelector("#f")).toBeNull();
    setShow(true);
    await expect.poll(() => document.querySelector("#f")?.className).toBe("mine fade show");
  });
});
