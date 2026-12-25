import {createSignal, flush} from "solid-js";
import {afterEach, describe, expect, test, vi} from "vitest";
import {page, userEvent} from "vitest/browser";
import {
  Nav,
  Navbar,
  NavDropdown,
  Offcanvas,
  type NavbarProps,
  type OffcanvasProps,
} from "../src/index.js";
import {$, exists, gone, render, shown, wait} from "./utils.js";

const click = (selector: string) => {
  $(selector).click();
  flush();
};
const classes = (selector: string) => [...$(selector).classList].sort().join(" ");
const activeId = () => document.activeElement?.id;
const settled = (selector: string, expected: string) =>
  expect.poll(() => classes(selector)).toBe(expected);

describe("Offcanvas", () => {
  function setup(props: Partial<OffcanvasProps> = {}) {
    const [show, setShow] = createSignal(false);
    const onHide = vi.fn(() => void setShow(false));
    const {host} = render(() => (
      <>
        <button id="open" onClick={() => setShow(true)}>
          open
        </button>
        <Offcanvas id="panel" show={show()} onHide={onHide} {...props}>
          <Offcanvas.Header closeButton>
            <Offcanvas.Title id="title">Title</Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>
            <input id="field" />
          </Offcanvas.Body>
        </Offcanvas>
      </>
    ));
    const open = async () => {
      $("#open").focus();
      click("#open");
      await shown("#panel");
    };
    return {host, onHide, open, setShow};
  }

  test("markup", async () => {
    const {open} = setup({
      class: "mine",
      backdropClass: "bd",
      placement: "end",
      style: {color: "red"},
      "aria-labelledby": "title",
    });
    expect(exists("#panel, .offcanvas-backdrop")).toBe(false);
    await open();
    expect($("#panel").parentElement).toBe(document.body);
    expect(classes("#panel")).toBe("mine offcanvas offcanvas-end show");
    expect($("#panel").getAttribute("role")).toBe("dialog");
    expect($("#panel").getAttribute("aria-modal")).toBe("true");
    expect($("#panel").getAttribute("aria-labelledby")).toBe("title");
    expect($("#panel").getAttribute("tabindex")).toBe("-1");
    expect($("#panel").style.color).toBe("red");
    expect(classes(".offcanvas-backdrop")).toBe("bd fade offcanvas-backdrop show");
    expect(getComputedStyle($(".offcanvas-backdrop")).opacity).toBe("0.5");
    expect(classes("#title")).toBe("h5 offcanvas-title");
    expect(exists(".offcanvas-header > .btn-close")).toBe(true);
    expect($("#panel").getBoundingClientRect().right).toBe(document.documentElement.clientWidth);
    expect(getComputedStyle(document.body).overflow).toBe("hidden");
  });

  test("slides in and out with Bootstrap's classes", async () => {
    const calls: string[] = [];
    const log = (name: string) => (node: HTMLElement) => {
      calls.push(`${name} ${node.id}`);
    };
    const {open} = setup({
      onEnter: log("enter"),
      onEntering: log("entering"),
      onEntered: log("entered"),
      onExit: log("exit"),
      onExiting: log("exiting"),
      onExited: log("exited"),
    });
    click("#open");
    await settled("#panel", "offcanvas offcanvas-start showing");
    await expect.poll(() => $("#panel").getAnimations()).toHaveLength(1);
    await shown("#panel");
    click(".btn-close");
    await settled("#panel", "hiding offcanvas offcanvas-start show");
    await expect.poll(() => $("#panel").getAnimations()).toHaveLength(1);
    await gone("#panel, .offcanvas-backdrop");
    expect(calls).toEqual(
      ["enter", "entering", "entered", "exit", "exiting", "exited"].map((name) => `${name} panel`),
    );
    expect(getComputedStyle(document.body).overflow).toBe("visible");
    // It can open again.
    await open();
  });

  test("focus moves in, stays in, and goes back", async () => {
    const {open} = setup();
    await open();
    expect($("#panel").contains(document.activeElement)).toBe(true);
    $("#field").focus();
    await userEvent.tab();
    expect(document.activeElement).toBe($(".btn-close"));
    await userEvent.keyboard("{Escape}");
    await gone("#panel");
    expect(activeId()).toBe("open");
  });

  test("Escape and the backdrop", async () => {
    const onEscapeKeyDown = vi.fn();
    const {open, onHide} = setup({onEscapeKeyDown});
    await open();
    click("#panel");
    expect(onHide).not.toHaveBeenCalled();
    click(".offcanvas-backdrop");
    expect(onHide).toHaveBeenCalledOnce();
    await gone("#panel");
    await open();
    await userEvent.keyboard("{Escape}");
    expect(onEscapeKeyDown).toHaveBeenCalledOnce();
    expect(onHide).toHaveBeenCalledTimes(2);
  });

  test("static backdrop, and no keyboard", async () => {
    const onEscapeKeyDown = vi.fn();
    const {open, onHide} = setup({backdrop: "static", keyboard: false, onEscapeKeyDown});
    await open();
    click(".offcanvas-backdrop");
    await userEvent.keyboard("{Escape}");
    expect(onHide).not.toHaveBeenCalled();
    expect(onEscapeKeyDown).not.toHaveBeenCalled();
  });

  test("scroll leaves the page usable", async () => {
    const {open} = setup({scroll: true, backdrop: false});
    await open();
    expect(exists(".offcanvas-backdrop")).toBe(false);
    expect(getComputedStyle(document.body).overflow).toBe("visible");
    expect($("#panel").hasAttribute("aria-modal")).toBe(false);
    $("#open").focus();
    expect(activeId()).toBe("open");
  });

  describe("in place", () => {
    const original = {width: window.innerWidth, height: window.innerHeight};
    afterEach(() => page.viewport(original.width, original.height));

    test("responsive keeps one element, wide or narrow", async () => {
      await page.viewport(600, 600);
      const {host, open, onHide} = setup({responsive: "lg"});
      const panel = $("#panel");
      expect(host.contains(panel)).toBe(true);
      expect(classes("#panel")).toBe("offcanvas-lg offcanvas-start");
      expect(panel.hasAttribute("role")).toBe(false);
      expect(panel.checkVisibility({checkVisibilityCSS: true})).toBe(false);

      $<HTMLInputElement>("#field").value = "kept";
      await open();
      expect($("#panel")).toBe(panel);
      expect(panel.getAttribute("role")).toBe("dialog");
      expect($(".offcanvas-backdrop").parentElement).toBe(panel.parentElement);

      // Growing past the breakpoint closes it, and shows the content in place.
      await page.viewport(1100, 600);
      await expect.poll(() => onHide.mock.calls.length).toBeGreaterThan(0);
      await settled("#panel", "offcanvas-lg offcanvas-start");
      expect(exists(".offcanvas-backdrop")).toBe(false);
      expect($<HTMLInputElement>("#field").value).toBe("kept");
      expect($("#field").checkVisibility({checkVisibilityCSS: true})).toBe(true);
      expect(getComputedStyle(document.body).overflow).toBe("visible");
    });
  });
});

describe("Navbar", () => {
  const setup = (props: Partial<NavbarProps> = {}) => {
    const onToggle = vi.fn();
    render(() => (
      <Navbar id="navbar" onToggle={onToggle} expand="xxl" {...props}>
        <Navbar.Brand href="/home">brand</Navbar.Brand>
        <Navbar.Toggle id="toggler" />
        <Navbar.Collapse id="collapse">
          <Nav id="nav" navbarScroll>
            <Nav.Link id="link" href="#home">
              home
            </Nav.Link>
            <NavDropdown id="more" title="More">
              <NavDropdown.Item id="item" eventKey="item">
                item
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
          <Navbar.Text>text</Navbar.Text>
        </Navbar.Collapse>
      </Navbar>
    ));
    return {onToggle};
  };

  test("markup", () => {
    setup();
    expect(classes("nav#navbar")).toBe("navbar navbar-expand-xxl");
    expect($("#navbar").hasAttribute("role")).toBe(false);
    expect($("a.navbar-brand").getAttribute("href")).toBe("/home");
    expect(classes("button#toggler")).toBe("collapsed navbar-toggler");
    expect($("#toggler").getAttribute("type")).toBe("button");
    expect($("#toggler").getAttribute("aria-label")).toBe("Toggle navigation");
    expect($("#toggler").getAttribute("aria-expanded")).toBe("false");
    expect(exists("#toggler > span.navbar-toggler-icon")).toBe(true);
    expect(classes("#collapse")).toBe("collapse navbar-collapse");
    expect(classes("#nav")).toBe("navbar-nav navbar-nav-scroll");
    expect(exists("span.navbar-text")).toBe(true);
  });

  test.each<[Partial<NavbarProps>, string]>([
    [{expand: true}, "navbar navbar-expand"],
    [{expand: undefined}, "navbar navbar-expand"],
    [{expand: false}, "navbar"],
    [{expand: "custom"}, "navbar navbar-expand-custom"],
    [{expand: false, variant: "dark", bg: "primary"}, "bg-primary navbar navbar-dark"],
    [{expand: false, fixed: "top"}, "fixed-top navbar"],
    [{expand: false, sticky: "bottom"}, "navbar sticky-bottom"],
    [{expand: false, bsPrefix: "my", class: "mine"}, "mine my"],
  ])("classes for %o", (props, expected) => {
    render(() => <Navbar id="n" {...props} />);
    expect(classes("#n")).toBe(expected);
  });

  test("other elements", () => {
    const onClick = vi.fn();
    render(() => (
      <>
        <Navbar as="div" id="a">
          <Navbar.Brand>brand</Navbar.Brand>
          <Navbar.Toggle as="p" id="toggler" label="Menu" onClick={onClick}>
            hi
          </Navbar.Toggle>
          <Nav id="plain" navbar={false} variant="pills" />
        </Navbar>
        <Navbar id="b" role="banner" />
      </>
    ));
    expect($("#a").getAttribute("role")).toBe("navigation");
    expect($("#b").getAttribute("role")).toBe("banner");
    expect(exists("span.navbar-brand")).toBe(true);
    expect($("p#toggler").textContent).toBe("hi");
    expect($("p#toggler").getAttribute("aria-label")).toBe("Menu");
    expect(classes("#plain")).toBe("nav nav-pills");
    click("#toggler");
    expect(onClick).toHaveBeenCalledOnce();
    expect(classes("#toggler")).toBe("navbar-toggler");
  });

  test("the toggle opens and closes the collapse", async () => {
    const {onToggle} = setup();
    click("#toggler");
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(classes("#toggler")).toBe("navbar-toggler");
    expect($("#toggler").getAttribute("aria-expanded")).toBe("true");
    await settled("#collapse", "collapse navbar-collapse show");
    click("#toggler");
    expect(onToggle).toHaveBeenLastCalledWith(false);
    await settled("#collapse", "collapse navbar-collapse");
  });

  test("collapseOnSelect, and onSelect", async () => {
    const onSelect = vi.fn();
    const {onToggle} = setup({defaultExpanded: true, collapseOnSelect: true, onSelect});
    // Opening a dropdown is not a choice.
    click("#more");
    expect(onToggle).not.toHaveBeenCalled();
    click("#item");
    expect(onSelect).toHaveBeenLastCalledWith("item", expect.any(Event));
    expect(onToggle).toHaveBeenLastCalledWith(false);
    await settled("#collapse", "collapse navbar-collapse");
    click("#link");
    expect(onSelect).toHaveBeenLastCalledWith("#home", expect.any(Event));
    expect(onToggle).toHaveBeenCalledOnce();
  });

  test("controlled", async () => {
    const {onToggle} = setup({expanded: true, collapseOnSelect: true});
    expect(classes("#collapse")).toBe("collapse navbar-collapse show");
    click("#link");
    expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);
    await wait(20);
    expect(classes("#collapse")).toBe("collapse navbar-collapse show");
  });

  test("with an Offcanvas", async () => {
    const onToggle = vi.fn();
    const onHide = vi.fn();
    const {host} = render(() => (
      <Navbar expand={false} onToggle={onToggle}>
        <Navbar.Toggle id="toggler" />
        <Navbar.Offcanvas id="panel" placement="end" onHide={onHide}>
          <Offcanvas.Header closeButton />
          <Offcanvas.Body>
            <Nav id="nav" />
          </Offcanvas.Body>
        </Navbar.Offcanvas>
      </Navbar>
    ));
    expect(host.contains($("#panel"))).toBe(true);
    expect($("#panel").checkVisibility({checkVisibilityCSS: true})).toBe(false);
    expect(classes("#nav")).toBe("navbar-nav");
    click("#toggler");
    await shown("#panel");
    click("#panel .btn-close");
    expect(onHide).toHaveBeenCalledOnce();
    expect(onToggle.mock.calls).toEqual([[true], [false]]);
    await settled("#panel", "offcanvas offcanvas-end");
  });
});
