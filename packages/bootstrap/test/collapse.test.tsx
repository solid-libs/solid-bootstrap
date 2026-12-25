import {createSignal, flush, For} from "solid-js";
import {describe, expect, test, vi} from "vitest";
import {
  Accordion,
  Collapse,
  ListGroup,
  Nav,
  Toast,
  ToastContainer,
  useAccordionButton,
  type AccordionEventKey,
  type AccordionProps,
  type CollapseProps,
  type ToastPosition,
} from "../src/index.js";
import {$, exists, gone, render, wait} from "./utils.js";

const click = (selector: string) => {
  $(selector).click();
  flush();
};
const classes = (selector: string) => [...$(selector).classList].sort().join(" ");
const settled = (selector: string, expected: string) =>
  expect.poll(() => classes(selector)).toBe(expected);

const recorder = () => {
  const calls: string[] = [];
  const log = (name: string) => (node: HTMLElement) => {
    calls.push(`${name} ${node.style.height}`);
  };
  return {
    calls,
    callbacks: {
      onEnter: log("enter"),
      onEntering: log("entering"),
      onEntered: log("entered"),
      onExit: log("exit"),
      onExiting: log("exiting"),
      onExited: log("exited"),
    },
  };
};

describe("Collapse", () => {
  const setup = (props: Partial<CollapseProps> = {}) => {
    const [open, setOpen] = createSignal(false);
    render(() => (
      <Collapse in={open()} {...props}>
        <div id="box" class="mine">
          <div style={{height: "80px", width: "200px"}}>content</div>
        </div>
      </Collapse>
    ));
    return (value: boolean) => {
      setOpen(value);
      flush();
    };
  };

  test("opens and closes, animating the height", async () => {
    const {calls, callbacks} = recorder();
    const setOpen = setup(callbacks);
    expect(classes("#box")).toBe("collapse mine");
    expect($("#box").offsetHeight).toBe(0);

    setOpen(true);
    await settled("#box", "collapsing mine");
    await expect.poll(() => $("#box").style.height).toBe("80px");
    expect($("#box").getAnimations()).toHaveLength(1);
    await settled("#box", "collapse mine show");
    expect($("#box").style.height).toBe("");
    expect($("#box").offsetHeight).toBe(80);

    setOpen(false);
    await settled("#box", "collapsing mine");
    await expect.poll(() => $("#box").getAnimations()).toHaveLength(1);
    await settled("#box", "collapse mine");
    expect(calls).toEqual([
      "enter 0px",
      "entering 80px",
      "entered ",
      "exit 80px",
      "exiting ",
      "exited ",
    ]);
  });

  test("can change its mind halfway", async () => {
    const setOpen = setup();
    setOpen(true);
    await wait(100);
    setOpen(false);
    await settled("#box", "collapse mine");
    expect($("#box").style.height).toBe("");
  });

  test("width", async () => {
    const setOpen = setup({dimension: "width"});
    expect(classes("#box")).toBe("collapse collapse-horizontal mine");
    setOpen(true);
    await expect.poll(() => $("#box").style.width).toBe("200px");
    await settled("#box", "collapse collapse-horizontal mine show");
    expect($("#box").style.width).toBe("");
  });

  test("starts open without animating, unless `appear`", async () => {
    render(() => (
      <>
        <Collapse in>
          <p id="a">a</p>
        </Collapse>
        <Collapse in appear>
          <p id="b">b</p>
        </Collapse>
      </>
    ));
    expect(classes("#a")).toBe("collapse show");
    await settled("#b", "collapsing");
    await settled("#b", "collapse show");
  });

  test("mounting, and a function child", async () => {
    const [open, setOpen] = createSignal(false);
    render(() => (
      <Collapse in={open()} mountOnEnter unmountOnExit>
        {(collapse) => <p id="box" class={["mine", collapse.class]} />}
      </Collapse>
    ));
    expect(exists("#box")).toBe(false);
    setOpen(true);
    await settled("#box", "collapse mine show");
    setOpen(false);
    await gone("#box");
  });
});

describe("Accordion", () => {
  const setup = (props: Partial<AccordionProps> = {}) =>
    render(() => (
      <Accordion {...props}>
        <For each={["0", "1"]}>
          {(key) => (
            <Accordion.Item eventKey={key} id={`item-${key}`}>
              <Accordion.Header>header {key}</Accordion.Header>
              <Accordion.Body>body {key}</Accordion.Body>
            </Accordion.Item>
          )}
        </For>
      </Accordion>
    ));
  const button = (key: string) => `#item-${key} .accordion-button`;
  const collapse = (key: string) => `#item-${key} .accordion-collapse`;
  const OPEN = "accordion-collapse collapse show";
  const CLOSED = "accordion-collapse collapse";

  test("markup", () => {
    setup({defaultActiveKey: "0", flush: true, class: "mine"});
    expect(classes(".accordion")).toBe("accordion accordion-flush mine");
    const header = $("#item-0.accordion-item > h2.accordion-header > button.accordion-button");
    expect(header.getAttribute("type")).toBe("button");
    expect(header.getAttribute("aria-expanded")).toBe("true");
    expect(header.classList.contains("collapsed")).toBe(false);
    expect(header.getAttribute("aria-controls")).toBe($(collapse("0")).id);
    expect(classes(collapse("0"))).toBe(OPEN);
    expect($(`${collapse("0")} > .accordion-body`).textContent).toBe("body 0");
    expect(classes(button("1"))).toBe("accordion-button collapsed");
    expect(classes(collapse("1"))).toBe(CLOSED);
  });

  test("opens one item at a time", async () => {
    const onSelect = vi.fn<(key: AccordionEventKey, event: Event) => void>();
    setup({defaultActiveKey: "0", onSelect});
    click(button("1"));
    expect(onSelect).toHaveBeenLastCalledWith("1", expect.any(Event));
    await settled(collapse("1"), OPEN);
    await settled(collapse("0"), CLOSED);
    click(button("1"));
    expect(onSelect).toHaveBeenLastCalledWith(null, expect.any(Event));
    await settled(collapse("1"), CLOSED);
  });

  test("alwaysOpen", async () => {
    const onSelect = vi.fn();
    setup({alwaysOpen: true, onSelect});
    click(button("0"));
    click(button("1"));
    expect(onSelect).toHaveBeenLastCalledWith(["0", "1"], expect.any(Event));
    await settled(collapse("0"), OPEN);
    await settled(collapse("1"), OPEN);
    click(button("0"));
    expect(onSelect).toHaveBeenLastCalledWith(["1"], expect.any(Event));
    await settled(collapse("0"), CLOSED);
  });

  test("a controlled accordion can be closed with null", async () => {
    const onSelect = vi.fn();
    const [active, setActive] = createSignal<AccordionEventKey | undefined>();
    render(() => (
      <Accordion
        activeKey={active()}
        onSelect={(key) => {
          onSelect(key);
          setActive(key);
        }}
      >
        <Accordion.Item eventKey={7} id="item-7">
          <Accordion.Header>header</Accordion.Header>
          <Accordion.Body>body</Accordion.Body>
        </Accordion.Item>
      </Accordion>
    ));
    click(button("7"));
    expect(onSelect).toHaveBeenLastCalledWith("7");
    await settled(collapse("7"), OPEN);
    click(button("7"));
    expect(onSelect).toHaveBeenLastCalledWith(null);
    await settled(collapse("7"), CLOSED);
  });

  test("stays put when the parent refuses", async () => {
    setup({activeKey: "0"});
    click(button("1"));
    await wait(50);
    expect(classes(collapse("0"))).toBe(OPEN);
    expect(classes(collapse("1"))).toBe(CLOSED);
  });

  test("header props go to the button", () => {
    const onClick = vi.fn();
    render(() => (
      <Accordion>
        <Accordion.Item eventKey="0" id="item-0">
          <Accordion.Header as="h3" onClick={onClick} aria-controls="x">
            header
          </Accordion.Header>
        </Accordion.Item>
        <Accordion.Item eventKey="1" id="item-1">
          <Accordion.Header disabled>header</Accordion.Header>
        </Accordion.Item>
      </Accordion>
    ));
    click("h3.accordion-header > button[aria-controls=x]");
    expect(onClick).toHaveBeenCalledOnce();
    expect($<HTMLButtonElement>(button("1")).disabled).toBe(true);
  });

  test("the body passes on transition callbacks", async () => {
    const {calls, callbacks} = recorder();
    render(() => (
      <Accordion>
        <Accordion.Item eventKey="0" id="item-0">
          <Accordion.Header>header</Accordion.Header>
          <Accordion.Body {...callbacks}>body</Accordion.Body>
        </Accordion.Item>
      </Accordion>
    ));
    click(button("0"));
    await expect.poll(() => calls.length).toBe(3);
    click(button("0"));
    await expect.poll(() => calls.length).toBe(6);
  });

  test("custom toggles and layouts", async () => {
    const onClick = vi.fn();
    const Toggle = () => <i id="toggle" onClick={useAccordionButton("x", onClick)} />;
    const PropToggle = (props: {eventKey: string}) => (
      <i id="prop-toggle" onClick={useAccordionButton(() => props.eventKey)} />
    );
    render(() => (
      <Accordion>
        <Toggle />
        <PropToggle eventKey="x" />
        <Accordion.Collapse as="section" id="content" eventKey="x">
          <b>content</b>
        </Accordion.Collapse>
      </Accordion>
    ));
    click("#toggle");
    expect(onClick).toHaveBeenCalledOnce();
    await settled("section#content", OPEN);
    click("#prop-toggle");
    await settled("section#content", CLOSED);
  });

  test("is not closed by selecting something inside it", async () => {
    const onSelect = vi.fn();
    render(() => (
      <Accordion defaultActiveKey="0" onSelect={onSelect}>
        <Accordion.Item eventKey="0">
          <Accordion.Body>
            <Nav>
              <Nav.Link href="#" id="link" eventKey="n">
                link
              </Nav.Link>
            </Nav>
            <ListGroup>
              <ListGroup.Item action eventKey="l" id="list-item">
                item
              </ListGroup.Item>
            </ListGroup>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    ));
    click("#link");
    click("#list-item");
    await wait(20);
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe("Toast", () => {
  test("markup", () => {
    const onClose = vi.fn();
    render(() => (
      <Toast class="mine" bg="primary" onClose={onClose}>
        <Toast.Header closeLabel="Dismiss" closeVariant="white">
          header
        </Toast.Header>
        <Toast.Body>body</Toast.Body>
      </Toast>
    ));
    expect(classes(".toast")).toBe("bg-primary fade mine show toast");
    expect($(".toast").getAttribute("role")).toBe("alert");
    expect($(".toast").getAttribute("aria-live")).toBe("assertive");
    expect($(".toast").getAttribute("aria-atomic")).toBe("true");
    expect(getComputedStyle($(".toast")).opacity).toBe("1");
    expect($(".toast > .toast-body").textContent).toBe("body");
    click(".toast-header > .btn-close.btn-close-white[aria-label=Dismiss]");
    expect(onClose).toHaveBeenCalledExactlyOnceWith(expect.any(Event));
  });

  test("overrides", () => {
    render(() => (
      <Toast role="status" aria-live="polite" animation={false}>
        <Toast.Header closeButton={false}>header</Toast.Header>
      </Toast>
    ));
    expect($(".toast[role=status]").getAttribute("aria-live")).toBe("polite");
    expect(classes(".toast")).toBe("show toast");
    expect(exists(".btn-close")).toBe(false);
  });

  test("fades in and out", async () => {
    const {calls, callbacks} = recorder();
    const [show, setShow] = createSignal(false);
    render(() => <Toast show={show()} {...callbacks} />);
    expect(exists(".toast")).toBe(false);
    setShow(true);
    await expect.poll(() => $(".toast").getAnimations().length).toBe(1);
    await expect.poll(() => calls.length).toBe(3);
    expect(classes(".toast")).toBe("fade show toast");
    setShow(false);
    await settled(".toast", "fade show showing toast");
    expect($(".toast").getAnimations().length).toBe(1);
    await gone(".toast");
    expect(calls.length).toBe(6);
  });

  test("autohide counts from when it was shown", async () => {
    const [show, setShow] = createSignal(true);
    const [delay, setDelay] = createSignal(150);
    const first = vi.fn();
    const second = vi.fn();
    const [onClose, setOnClose] = createSignal({call: first});
    render(() => <Toast autohide show={show()} delay={delay()} onClose={onClose().call} />);
    await wait(50);
    setDelay(5000);
    setOnClose({call: second});
    await expect.poll(() => second.mock.calls).toEqual([[]]);
    expect(first).not.toHaveBeenCalled();
    setShow(false);
  });

  test("autohide stops", async () => {
    const [show, setShow] = createSignal(true);
    const [autohide, setAutohide] = createSignal(true);
    const onClose = vi.fn();
    render(() => (
      <>
        <Toast onClose={onClose} />
        <Toast autohide show={show()} delay={60} onClose={onClose} />
        <Toast autohide={autohide()} delay={60} onClose={onClose} />
      </>
    ));
    const {unmount} = render(() => <Toast autohide delay={60} onClose={onClose} />);
    unmount();
    setShow(false);
    setAutohide(false);
    await wait(150);
    expect(onClose).not.toHaveBeenCalled();
  });

  test.each<[ToastPosition, string]>([
    ["top-start", "start-0 top-0"],
    ["top-center", "start-50 top-0 translate-middle-x"],
    ["middle-center", "start-50 top-50 translate-middle"],
    ["middle-end", "end-0 top-50 translate-middle-y"],
    ["bottom-end", "bottom-0 end-0"],
  ])("ToastContainer %s", (position, expected) => {
    render(() => <ToastContainer id="c" position={position} containerPosition="fixed" />);
    expect($("#c").className.split(" ").sort().join(" ")).toBe(
      ["toast-container", "position-fixed", ...expected.split(" ")].sort().join(" "),
    );
  });
});
