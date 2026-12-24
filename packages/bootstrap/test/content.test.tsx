import {createSignal, flush} from "solid-js";
import {describe, expect, test, vi} from "vitest";
import {userEvent} from "vitest/browser";
import {Alert, Anchor, ListGroup, Tab} from "../src/index.js";
import {$, exists, gone, render} from "./utils.js";

describe("Alert", () => {
  test("markup", () => {
    let ref: HTMLElement | undefined;
    render(() => (
      <Alert id="a" class="mine" ref={(node) => (ref = node)}>
        <strong>Message</strong>
      </Alert>
    ));
    expect(ref).toBe($("#a"));
    expect($("#a").getAttribute("role")).toBe("alert");
    expect($("#a").className).toBe("mine alert alert-primary fade show");
    expect([...$("#a").children].map((child) => child.localName)).toEqual(["strong"]);
  });
  test("variants, and no transition", () => {
    render(() => (
      <>
        <Alert id="a" variant="danger" transition={false} />
        <Alert id="b" variant="" transition={false} />
        <Alert id="c" show={false} transition={false} />
        <Alert id="d" defaultShow={false} />
      </>
    ));
    expect($("#a").className).toBe("alert alert-danger");
    expect($("#b").className).toBe("alert");
    expect(exists("#c, #d")).toBe(false);
  });
  test.each([true, false])("closes itself, transition: %s", async (transition) => {
    const onClose = vi.fn();
    const onExited = vi.fn();
    render(() => (
      <Alert id="a" dismissible {...{transition, onClose, onExited}} closeVariant="white">
        x
      </Alert>
    ));
    expect($("#a").classList).toContain("alert-dismissible");
    expect($("#a .btn-close").getAttribute("aria-label")).toBe("Close alert");
    expect($("#a .btn-close").classList).toContain("btn-close-white");
    $("#a .btn-close").click();
    await gone("#a");
    expect(onClose).toHaveBeenCalledExactlyOnceWith(false, expect.any(Event));
    expect(onExited).toHaveBeenCalledOnce();
  });
  test("a controlled alert waits for its parent, and can come back", async () => {
    const [show, setShow] = createSignal(true);
    const onClose = vi.fn();
    render(() => (
      <Alert id="a" dismissible show={show()} onClose={onClose}>
        x
      </Alert>
    ));
    $("#a .btn-close").click();
    flush();
    expect(onClose).toHaveBeenCalledOnce();
    expect($("#a").classList).toContain("show");
    setShow(false);
    await gone("#a");
    setShow(true);
    await expect.poll(() => exists("#a.show")).toBe(true);
  });
});

test("Anchor is a button when it goes nowhere", async () => {
  const onClick = vi.fn((event: Event) => event.preventDefault());
  render(() => (
    <>
      <Anchor id="a" onClick={onClick} />
      <Anchor id="b" href="/x" onClick={onClick} />
      <Anchor id="c" href="/x" disabled onClick={onClick} />
    </>
  ));
  expect(["#a", "#b", "#c"].map((id) => $(id).getAttribute("role"))).toEqual([
    "button",
    null,
    "button",
  ]);
  $("#a").focus();
  await userEvent.keyboard(" ");
  expect(onClick).toHaveBeenCalledTimes(1);
  $("#b").focus();
  await userEvent.keyboard(" ");
  expect(onClick).toHaveBeenCalledTimes(1);
  $("#b").click();
  $("#c").click();
  expect(onClick).toHaveBeenCalledTimes(2);
  expect($("#c").hasAttribute("href")).toBe(false);
});

describe("ListGroup", () => {
  test("item elements", () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    render(() => (
      <form onSubmit={onSubmit}>
        <ListGroup.Item id="div" />
        <ListGroup.Item id="button" action aria-controls="mine" />
        <ListGroup.Item id="link" action href="/foo" />
        <ListGroup.Item id="as" as="span" />
      </form>
    ));
    expect(["#div", "#button", "#link", "#as"].map((id) => $(id).localName)).toEqual([
      "div",
      "button",
      "a",
      "span",
    ]);
    expect($("#link").getAttribute("href")).toBe("/foo");
    expect($("#link").className).toBe("list-group-item list-group-item-action");
    expect($("#button").getAttribute("aria-controls")).toBe("mine");
    $("#button").click();
    expect(onSubmit).not.toHaveBeenCalled();
  });
  test("disabled items", () => {
    const onClick = vi.fn();
    render(() => (
      <>
        <ListGroup.Item id="a" action disabled onClick={onClick} />
        <ListGroup.Item id="b" disabled tabindex={4} />
        <ListGroup.Item id="c" onClick={onClick} />
      </>
    ));
    $("#a").click();
    expect(onClick).not.toHaveBeenCalled();
    expect($("#a").classList).toContain("disabled");
    expect($("#a").getAttribute("aria-disabled")).toBe("true");
    expect([$("#a").tabIndex, $("#b").tabIndex]).toEqual([-1, 4]);
    $("#c").click();
    expect(onClick).toHaveBeenCalledOnce();
  });
  test("selection, uncontrolled and controlled", () => {
    const onSelect = vi.fn();
    render(() => (
      <>
        <ListGroup defaultActiveKey={1} onSelect={onSelect}>
          <ListGroup.Item id="a1" action eventKey={1} />
          <ListGroup.Item id="a2" action eventKey={2} />
        </ListGroup>
        <ListGroup activeKey="1">
          <ListGroup.Item id="b1" action eventKey="1" />
          <ListGroup.Item id="b2" action eventKey="2" />
        </ListGroup>
      </>
    ));
    const active = () => [...document.querySelectorAll(".active")].map((item) => item.id);
    expect(active()).toEqual(["a1", "b1"]);
    $("#a2").click();
    $("#b2").click();
    flush();
    expect(active()).toEqual(["a2", "b1"]);
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("2", expect.any(Event));
    expect($("#a1").hasAttribute("role")).toBe(false);
  });
  test("works as tabs in a Tab.Container", async () => {
    render(() => (
      <Tab.Container id="t" defaultActiveKey="a">
        <ListGroup>
          <ListGroup.Item action eventKey="a">
            A
          </ListGroup.Item>
          <ListGroup.Item action eventKey="x" disabled>
            X
          </ListGroup.Item>
          <ListGroup.Item action eventKey="b">
            B
          </ListGroup.Item>
        </ListGroup>
        <Tab.Content>
          <Tab.Pane eventKey="a">pane a</Tab.Pane>
          <Tab.Pane eventKey="b">pane b</Tab.Pane>
        </Tab.Content>
      </Tab.Container>
    ));
    expect($(".list-group").getAttribute("role")).toBe("tablist");
    expect($("#t-tab-a").getAttribute("aria-controls")).toBe("t-pane-a");
    expect([$("#t-tab-a").tabIndex, $("#t-tab-b").tabIndex]).toEqual([0, -1]);
    $("#t-tab-a").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe($("#t-tab-b"));
    expect($("#t-tab-b").getAttribute("aria-selected")).toBe("true");
    await expect.poll(() => $(".tab-pane.active").textContent).toBe("pane b");
  });
});
