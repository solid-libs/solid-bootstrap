import "flatpickr/dist/flatpickr.css";
import flatpickr from "flatpickr";
import {createSignal, flush, onSettled} from "solid-js";
import {afterEach, describe, expect, test, vi} from "vitest";
import {userEvent} from "vitest/browser";
import {Button, Modal, OverlayTrigger, Popover, Tooltip, type ModalProps} from "../src/index.js";
import {$, exists, gone, render, shown, wait} from "./utils.js";

/** A page with an opener, a link behind the modal, and a modal that starts closed. */
function setup(props: Partial<ModalProps> = {}, content?: () => ModalProps["children"]) {
  const [show, setShow] = createSignal(false);
  const onHide = vi.fn(() => void setShow(false));
  const page = render(() => (
    <>
      <button id="open" onClick={() => setShow(true)}>
        open
      </button>
      <a id="behind" href="#x">
        behind
      </a>
      <Modal id="dialog" show={show()} onHide={onHide} {...props}>
        {content?.() ?? (
          <>
            <Modal.Header closeButton>
              <Modal.Title>Title</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <input id="first" />
            </Modal.Body>
            <Modal.Footer>
              <Button id="last">Save</Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  ));
  const open = async () => {
    // By keyboard, because Safari does not focus a button that is clicked.
    await press("#open");
    await shown(".modal");
  };
  return {...page, onHide, open, setShow};
}

async function press(selector: string) {
  $(selector).focus();
  await userEvent.keyboard("{Enter}");
}

const activeId = () => document.activeElement?.id;

describe("markup", () => {
  test("is what Bootstrap's CSS expects", async () => {
    const {open} = setup({
      class: "mine",
      style: {color: "red"},
      dialogClass: "dlg",
      contentClass: "cnt",
      backdropClass: "bd",
      size: "lg",
      centered: true,
      scrollable: true,
      fullscreen: "sm-down",
      "aria-labelledby": "t",
      "data-x": "1",
    } as Partial<ModalProps>);
    expect(exists(".modal, .modal-backdrop")).toBe(false);
    await open();
    const modal = $("body > .modal.fade.show.mine");
    expect(modal.getAttribute("role")).toBe("dialog");
    expect(modal.getAttribute("aria-modal")).toBe("true");
    expect(modal.getAttribute("aria-labelledby")).toBe("t");
    expect(modal.style.color).toBe("red");
    expect(modal.style.display).toBe("block");
    const dialog = $(".modal > .modal-dialog");
    expect(dialog.className).toBe(
      "modal-dialog dlg modal-lg modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down",
    );
    expect(dialog.dataset.x).toBe("1");
    expect($(".modal-dialog > .modal-content.cnt > .modal-header > .modal-title").className).toBe(
      "h4 modal-title",
    );
    expect(exists("body > .modal-backdrop.fade.show.bd")).toBe(true);
  });
  test("fullscreen, container, animation={false}, backdrop={false}, dialogAs", async () => {
    const container = document.createElement("section");
    document.body.append(container);
    render(() => (
      <>
        <Modal show animation={false} backdrop={false} fullscreen container={container} class="a" />
        <Modal
          show
          class="b"
          dialogAs={(props: {children?: ModalProps["children"]}) => (
            <p id="custom">{props.children}</p>
          )}
        >
          hi
        </Modal>
      </>
    ));
    await shown(".b");
    expect($("section > .a").className).toBe("a modal show");
    expect(exists(".a > .modal-fullscreen")).toBe(true);
    expect(document.querySelectorAll(".modal-backdrop")).toHaveLength(1);
    expect($(".b > #custom").textContent).toBe("hi");
    container.remove();
  });
  test("Modal.Header works outside a modal", async () => {
    const onHide = vi.fn();
    render(() => (
      <Modal.Header closeButton closeLabel="Bye" closeVariant="white" onHide={onHide} />
    ));
    await userEvent.click($(".btn-close-white[aria-label=Bye]"));
    expect(onHide).toHaveBeenCalledOnce();
  });
});

describe("closing", () => {
  test("close button, backdrop and Escape", async () => {
    const {open, onHide} = setup();
    await open();
    await userEvent.click($(".btn-close"));
    await gone(".modal, .modal-backdrop");
    await open();
    await userEvent.click($(".modal"), {position: {x: 5, y: 5}});
    await gone(".modal, .modal-backdrop");
    await open();
    await userEvent.keyboard("{Escape}");
    await gone(".modal, .modal-backdrop");
    expect(onHide).toHaveBeenCalledTimes(3);
  });
  test("clicking inside does not close, even if released outside", async () => {
    const {open, onHide} = setup();
    await open();
    await userEvent.click($(".modal-body"));
    $(".modal-body").dispatchEvent(new MouseEvent("mousedown", {bubbles: true}));
    $(".modal").dispatchEvent(new MouseEvent("mouseup", {bubbles: true}));
    $(".modal").click();
    expect(onHide).not.toHaveBeenCalled();
  });
  test("a parent that ignores onHide keeps it open", async () => {
    render(() => <Modal show />);
    await shown(".modal");
    await userEvent.keyboard("{Escape}");
    await wait(400);
    expect($(".modal").classList).toContain("show");
  });
  test("static backdrop bounces", async () => {
    const {open, onHide} = setup({backdrop: "static", keyboard: false});
    await open();
    // Counted, because a bounce can be over before a slow browser reports back.
    let bounces = 0;
    const observer = new MutationObserver((changes) => {
      const was = changes[0]?.oldValue?.includes("modal-static");
      if (!was && $(".modal").classList.contains("modal-static")) bounces += 1;
    });
    observer.observe($(".modal"), {attributeFilter: ["class"], attributeOldValue: true});
    const settled = () => expect.poll(() => $(".modal").className).not.toContain("modal-static");
    await userEvent.click($(".modal"), {position: {x: 5, y: 5}});
    await expect.poll(() => bounces).toBe(1);
    await settled();
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => bounces).toBe(2);
    await settled();
    observer.disconnect();
    expect(onHide).not.toHaveBeenCalled();
  });
  test("onEscapeKeyDown can prevent closing", async () => {
    const {open, onHide} = setup({onEscapeKeyDown: (event) => event.preventDefault()});
    await open();
    await userEvent.keyboard("{Escape}");
    expect(onHide).not.toHaveBeenCalled();
  });
  test("callbacks run in order each time", async () => {
    const log: string[] = [];
    const names = [
      "onShow",
      "onEnter",
      "onEntering",
      "onEntered",
      "onExit",
      "onExiting",
      "onExited",
    ];
    const {open, setShow} = setup(
      Object.fromEntries(
        names.map((name) => [name, () => void log.push(name)]),
      ) as unknown as Partial<ModalProps>,
    );
    for (let round = 0; round < 2; round++) {
      log.length = 0;
      await open();
      await expect.poll(() => log.includes("onEntered")).toBe(true);
      setShow(false);
      await gone(".modal");
      expect([...log].sort()).toEqual([...names].sort());
      expect(log.filter((name) => name !== "onShow")).toEqual(names.slice(1));
    }
  });
  test("reopening while it closes", async () => {
    const {open, setShow} = setup();
    await open();
    setShow(false);
    await wait(50);
    setShow(true);
    await wait(500);
    expect($(".modal").classList).toContain("show");
    expect(getComputedStyle($(".modal")).opacity).toBe("1");
    expect(exists(".modal-backdrop.show")).toBe(true);
  });
  test("a spinner inside does not stop it closing", async () => {
    const {open, setShow} = setup({}, () => <div class="spinner-border" />);
    await userEvent.click($("#open"));
    await expect.poll(() => exists(".modal.show")).toBe(true);
    void open;
    setShow(false);
    await gone(".modal");
  });
});

describe("focus", () => {
  test("moves in, wraps with Tab both ways, and returns", async () => {
    const {open} = setup();
    await open();
    expect(document.activeElement).toBe($(".btn-close"));
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(activeId()).toBe("last");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe($(".btn-close"));
    await userEvent.keyboard("{Escape}");
    await gone(".modal");
    expect(activeId()).toBe("open");
  });
  test("goes to [autofocus], and is left alone if the content took it", async () => {
    const a = setup({}, () => (
      <>
        <button />
        <input id="auto" autofocus />
      </>
    ));
    await a.open();
    expect(activeId()).toBe("auto");
    a.unmount();
    const Field = () => {
      let input!: HTMLInputElement;
      onSettled(() => input.focus());
      return <input id="own" ref={(node) => (input = node)} />;
    };
    const b = setup({}, () => (
      <>
        <button />
        <Field />
      </>
    ));
    await b.open();
    expect(activeId()).toBe("own");
    await userEvent.keyboard("{Escape}");
    await gone(".modal");
    expect(activeId()).toBe("open");
  });
  test("cannot Tab to the page behind from an empty modal", async () => {
    const {open} = setup({}, () => "nothing focusable");
    await open();
    expect(document.activeElement).toBe($(".modal"));
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe($(".modal"));
  });
  test("autoFocus and restoreFocus can be turned off", async () => {
    const {open} = setup({autoFocus: false, restoreFocus: false, enforceFocus: false});
    await open();
    expect($(".modal").contains(document.activeElement)).toBe(false);
    $("#first").focus();
    await userEvent.keyboard("{Escape}");
    await gone(".modal");
    expect(activeId()).not.toBe("open");
  });
});

describe("page", () => {
  test("does not scroll or shift while open, and is restored", async () => {
    document.body.style.paddingRight = "7px";
    const {open, host, setShow} = setup();
    const tall = document.createElement("div");
    tall.style.height = "3000px";
    const bar = document.createElement("nav");
    bar.className = "fixed-top";
    host.append(tall, bar);
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    await open();
    expect(document.body.style.overflow).toBe("hidden");
    expect(document.body.style.paddingRight).toBe(`${7 + scrollbar}px`);
    expect(document.body.classList).toContain("modal-open");
    setShow(false);
    await gone(".modal");
    expect(document.body.style.overflow).toBe("");
    expect(document.body.style.paddingRight).toBe("7px");
    expect(bar.style.paddingRight).toBe("");
    expect(document.body.classList).not.toContain("modal-open");
  });
  test("unmounting while open cleans up", async () => {
    const {open, unmount} = setup();
    await open();
    unmount();
    expect(exists(".modal, .modal-backdrop")).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });
  test("nested modals close one at a time", async () => {
    const [outer, setOuter] = createSignal(true);
    const [inner, setInner] = createSignal(false);
    render(() => (
      <Modal class="outer" show={outer()} onHide={() => setOuter(false)}>
        <button id="more" onClick={() => setInner(true)} />
        <Modal class="inner" show={inner()} onHide={() => setInner(false)}>
          <button id="deep" />
        </Modal>
      </Modal>
    ));
    await shown(".outer");
    await press("#more");
    await shown(".inner");
    await userEvent.keyboard("{Tab}");
    expect(activeId()).toBe("deep");
    await userEvent.keyboard("{Escape}");
    await gone(".inner");
    expect(exists(".outer.show")).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
    expect(activeId()).toBe("more");
    await userEvent.keyboard("{Escape}");
    await gone(".outer");
    expect(document.body.style.overflow).toBe("");
  });
});

describe("other widgets inside", () => {
  let picker: flatpickr.Instance | undefined;
  afterEach(() => {
    picker?.destroy();
    picker = undefined;
  });
  const DateField = () => {
    let input!: HTMLInputElement;
    onSettled(() => {
      picker = flatpickr(input, {defaultDate: "2026-05-10"}) as flatpickr.Instance;
    });
    return <input id="date" ref={(node) => (input = node)} />;
  };
  const withPicker = () => (
    <>
      <button id="before" />
      <DateField />
      <input id="native" type="date" />
    </>
  );

  test("a date picker attached to <body> can be used", async () => {
    const {open, onHide} = setup({}, withPicker);
    await open();
    await userEvent.click($("#date"));
    await expect.poll(() => picker!.isOpen).toBe(true);
    expect(picker!.calendarContainer.parentElement).toBe(document.body);
    const year = picker!.currentYearElement;
    await userEvent.click(year);
    await wait(30);
    expect(document.activeElement).toBe(year);
    await userEvent.click($('.flatpickr-day[aria-label="May 20, 2026"]'));
    expect($<HTMLInputElement>("#date").value).toBe("2026-05-20");
    await userEvent.fill($("#native"), "2026-06-01");
    expect($<HTMLInputElement>("#native").value).toBe("2026-06-01");
    expect(onHide).not.toHaveBeenCalled();
    expect(exists(".modal.show")).toBe(true);
  });
  test("Escape closes the date picker first, then the modal", async () => {
    const {open, onHide} = setup({}, withPicker);
    await open();
    await userEvent.click($("#date"));
    await expect.poll(() => picker!.isOpen).toBe(true);
    await userEvent.keyboard("{Escape}");
    expect(picker!.isOpen).toBe(false);
    expect(onHide).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(onHide).toHaveBeenCalledOnce();
  });
  test("a tooltip and a popover appear above it", async () => {
    const {open, onHide} = setup({}, () => (
      <>
        <OverlayTrigger overlay={<Tooltip id="tip">tip</Tooltip>}>
          <button id="hover">h</button>
        </OverlayTrigger>
        <OverlayTrigger
          trigger="click"
          rootClose
          placement="bottom"
          overlay={
            <Popover>
              <input id="inside" />
            </Popover>
          }
        >
          <button id="click">c</button>
        </OverlayTrigger>
      </>
    ));
    await open();
    await userEvent.hover($("#hover"));
    await shown(".tooltip");
    const z = (selector: string) => Number(getComputedStyle($(selector)).zIndex);
    expect(z(".tooltip")).toBeGreaterThan(z(".modal"));
    await userEvent.click($("#click"));
    await shown(".popover");
    expect(z(".popover")).toBeGreaterThan(z(".modal"));
    await userEvent.click($("#inside"));
    expect(activeId()).toBe("inside");
    await userEvent.keyboard("{Escape}");
    await gone(".popover");
    expect(onHide).not.toHaveBeenCalled();
    flush();
    expect(exists(".modal.show")).toBe(true);
  });
});
