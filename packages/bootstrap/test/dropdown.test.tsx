import {createSignal, flush, Show} from "solid-js";
import {describe, expect, test, vi} from "vitest";
import {userEvent} from "vitest/browser";
import {dropdownPlacement} from "../src/internal/dropdownPlacement.js";
import {
  ButtonGroup,
  Button,
  Dropdown,
  DropdownButton,
  InputGroup,
  Modal,
  Nav,
  Navbar,
  NavDropdown,
  SplitButton,
  type AlignType,
  type DropDirection,
  type DropdownMenuProps,
  type DropdownProps,
} from "../src/index.js";
import {$, exists, render, shown, wait} from "./utils.js";

const click = (selector: string) => {
  $(selector).click();
  flush();
};
const classes = (selector: string) => [...$(selector).classList].sort().join(" ");
const activeId = () => document.activeElement?.id;
const isOpen = () => document.querySelector("#menu.show") !== null;

function Items() {
  return (
    <>
      <Dropdown.Item id="one" eventKey="1">
        One
      </Dropdown.Item>
      <Dropdown.Item id="off" eventKey="2" disabled>
        Off
      </Dropdown.Item>
      <Dropdown.Item id="three" href="#three">
        Three
      </Dropdown.Item>
      <Dropdown.Item id="plain">No key</Dropdown.Item>
    </>
  );
}

function setup(props: Partial<DropdownProps> = {}, menu: Partial<DropdownMenuProps> = {}) {
  const onToggle = vi.fn();
  render(() => (
    <>
      <button id="before">before</button>
      <Dropdown id="dropdown" onToggle={onToggle} {...props}>
        <Dropdown.Toggle id="toggle">Toggle</Dropdown.Toggle>
        <Dropdown.Menu id="menu" {...menu}>
          <Items />
        </Dropdown.Menu>
      </Dropdown>
      <button id="after">after</button>
    </>
  ));
  return {onToggle};
}
const lastToggle = (onToggle: ReturnType<typeof vi.fn>) => {
  const [show, meta] = onToggle.mock.lastCall as [boolean, {source: string; originalEvent: Event}];
  expect(meta.originalEvent).toBeInstanceOf(Event);
  return [show, meta.source];
};

describe("markup", () => {
  test("closed, then open", async () => {
    setup({class: "mine"}, {class: "menu", variant: "dark"});
    expect(classes("#dropdown")).toBe("dropdown mine");
    expect(classes("#toggle")).toBe("btn btn-primary dropdown-toggle");
    expect($("#toggle").getAttribute("aria-expanded")).toBe("false");
    expect(exists("#menu")).toBe(false);

    click("#toggle");
    expect(classes("#dropdown")).toBe("dropdown mine show");
    expect(classes("#toggle")).toBe("btn btn-primary dropdown-toggle show");
    expect($("#toggle").getAttribute("aria-expanded")).toBe("true");
    expect(classes("#menu")).toBe("dropdown-menu dropdown-menu-dark menu show");
    expect($("#menu").getAttribute("aria-labelledby")).toBe("toggle");
    expect(classes("#one")).toBe("dropdown-item");
    expect(classes("#off")).toBe("disabled dropdown-item");
    await shown("#menu");

    click("#toggle");
    expect(classes("#menu")).toBe("dropdown-menu dropdown-menu-dark menu");
    expect($("#menu").checkVisibility()).toBe(false);
  });

  test("a generated id connects the toggle and the menu", () => {
    render(() => (
      <Dropdown defaultShow>
        <Dropdown.Toggle class="t">Toggle</Dropdown.Toggle>
        <Dropdown.Menu>
          <Dropdown.Header>Header</Dropdown.Header>
          <Dropdown.ItemText>Text</Dropdown.ItemText>
          <Dropdown.Divider class="mine" />
        </Dropdown.Menu>
      </Dropdown>
    ));
    expect($(".t").id).toBeTruthy();
    expect($(".dropdown-menu").getAttribute("aria-labelledby")).toBe($(".t").id);
    expect($("div.dropdown-header").getAttribute("role")).toBe("heading");
    expect($("span.dropdown-item-text").textContent).toBe("Text");
    expect($("hr.dropdown-divider.mine").getAttribute("role")).toBe("separator");
  });

  test.each<[DropDirection, string]>([
    ["down-centered", "dropdown-center"],
    ["up", "dropup"],
    ["up-centered", "dropup dropup-center"],
    ["end", "dropend"],
    ["start", "dropstart"],
  ])("drop %s", (drop, expected) => {
    setup({drop});
    expect(classes("#dropdown")).toBe(expected);
  });

  test.each<[AlignType, string, boolean]>([
    ["start", "dropdown-menu show", false],
    ["end", "dropdown-menu dropdown-menu-end show", false],
    [{lg: "end"}, "dropdown-menu dropdown-menu-lg-end show", true],
    [{lg: "start"}, "dropdown-menu dropdown-menu-end dropdown-menu-lg-start show", true],
  ])("align %o", (align, expected, isStatic) => {
    setup({align, defaultShow: true});
    expect(classes("#menu")).toBe(expected);
    expect($("#menu").getAttribute("data-bs-popper")).toBe(isStatic ? "static" : null);
  });

  test("renderOnMount, bsPrefix, and a menu on its own", () => {
    render(() => (
      <>
        <Dropdown bsPrefix="dd" id="dropdown">
          <Dropdown.Toggle id="toggle" bsPrefix="dt" childBsPrefix="b" />
          <Dropdown.Menu id="menu" bsPrefix="dm" renderOnMount />
        </Dropdown>
        <Dropdown.Menu id="alone" show align="end" />
      </>
    ));
    expect(classes("#dropdown")).toBe("dd");
    expect(classes("#toggle")).toBe("b b-primary dt");
    expect(classes("#menu")).toBe("dm");
    expect(classes("#alone")).toBe("dropdown-menu dropdown-menu-end show");
  });

  test("in an input group it has no element of its own", () => {
    render(() => (
      <InputGroup id="group">
        <Dropdown class="nope" defaultShow>
          <Dropdown.Toggle id="toggle">Toggle</Dropdown.Toggle>
          <Dropdown.Menu id="menu" />
        </Dropdown>
      </InputGroup>
    ));
    expect(exists(".nope")).toBe(false);
    expect($("#toggle").parentElement?.id).toBe("group");
    expect($("#toggle").classList.contains("show")).toBe(true);
    expect($("#menu").parentElement?.id).toBe("group");
  });
});

describe("position", () => {
  const box = (selector: string) => $(selector).getBoundingClientRect();

  test("below, lined up at either edge, and flipped", async () => {
    const [props, setProps] = createSignal<Partial<DropdownProps>>({});
    render(() => (
      <Dropdown show {...props()} style={{position: "absolute", top: "20px", left: "300px"}}>
        <Dropdown.Toggle id="toggle">Toggle</Dropdown.Toggle>
        <Dropdown.Menu id="menu">
          <Items />
        </Dropdown.Menu>
      </Dropdown>
    ));
    const near = (actual: () => number, expected: () => number) =>
      expect.poll(() => Math.abs(actual() - expected())).toBeLessThan(1.5);
    await shown("#menu");
    await near(
      () => box("#menu").top,
      () => box("#toggle").bottom + 2,
    );
    await near(
      () => box("#menu").left,
      () => box("#toggle").left,
    );
    setProps({align: "end"});
    await near(
      () => box("#menu").right,
      () => box("#toggle").right,
    );
    setProps({drop: "end"});
    await near(
      () => box("#menu").left,
      () => box("#toggle").right + 2,
    );
    // There is no room above.
    setProps({drop: "up"});
    await near(
      () => box("#menu").top,
      () => box("#toggle").bottom + 2,
    );
  });

  test("placements", () => {
    expect(dropdownPlacement("down", "start", false)).toBe("bottom-start");
    expect(dropdownPlacement("up", "end", false)).toBe("top-end");
    expect(dropdownPlacement("up-centered", "end", false)).toBe("top");
    expect(dropdownPlacement("down-centered", "end", true)).toBe("bottom");
    expect(dropdownPlacement("end", "start", false)).toBe("right-start");
    expect(dropdownPlacement("end", "start", true)).toBe("left-start");
    expect(dropdownPlacement("start", "end", false)).toBe("left-end");
    expect(dropdownPlacement("start", "end", true)).toBe("right-end");
  });
});

describe("opening and closing", () => {
  test("onToggle says what happened", async () => {
    const onSelect = vi.fn();
    const {onToggle} = setup({onSelect});
    click("#toggle");
    expect(lastToggle(onToggle)).toEqual([true, "click"]);
    click("#toggle");
    expect(lastToggle(onToggle)).toEqual([false, "click"]);
    click("#toggle");
    click("#one");
    expect(lastToggle(onToggle)).toEqual([false, "select"]);
    expect(onSelect).toHaveBeenLastCalledWith("1", expect.any(Event));
    click("#toggle");
    click("#three");
    expect(onSelect).toHaveBeenLastCalledWith("#three", expect.any(Event));
    click("#toggle");
    click("#plain");
    expect(isOpen()).toBe(false);
    expect(onSelect).toHaveBeenCalledTimes(2);
    click("#toggle");
    await wait(10);
    await userEvent.click($("#before"));
    expect(lastToggle(onToggle)).toEqual([false, "rootClose"]);
    expect(isOpen()).toBe(false);
  });

  test("a disabled item does nothing", () => {
    const onSelect = vi.fn();
    setup({defaultShow: true, onSelect});
    click("#off");
    expect(onSelect).not.toHaveBeenCalled();
    expect(isOpen()).toBe(true);
  });

  test("an item's onClick can stop the selection", () => {
    const onSelect = vi.fn();
    render(() => (
      <Dropdown defaultShow onSelect={onSelect}>
        <Dropdown.Menu id="menu">
          <Dropdown.Item id="a" eventKey="a" onClick={(event) => event.stopPropagation()} />
        </Dropdown.Menu>
      </Dropdown>
    ));
    click("#a");
    expect(onSelect).not.toHaveBeenCalled();
    expect(isOpen()).toBe(true);
  });

  test("controlled, and refusing to close", async () => {
    const {onToggle} = setup({show: true});
    await shown("#menu");
    $("#one").focus();
    click("#one");
    expect(lastToggle(onToggle)).toEqual([false, "select"]);
    expect(isOpen()).toBe(true);
    expect(activeId()).toBe("one");
  });

  test.each(["click", "mousedown"] as const)("rootCloseEvent %s with the toggle", async (event) => {
    const {onToggle} = setup({}, {rootCloseEvent: event});
    await userEvent.click($("#toggle"));
    expect(isOpen()).toBe(true);
    await wait(10);
    await userEvent.click($("#toggle"));
    expect(isOpen()).toBe(false);
    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  test.each<[DropdownProps["autoClose"], boolean, boolean]>([
    [true, true, true],
    [false, false, false],
    ["inside", true, false],
    ["outside", false, true],
  ])("autoClose %s", async (autoClose, onItem, onOutside) => {
    setup({autoClose});
    click("#toggle");
    click("#one");
    expect(isOpen()).toBe(!onItem);
    if (onItem) click("#toggle");
    await wait(10);
    await userEvent.click($("#before"));
    expect(isOpen()).toBe(!onOutside);
    if (onOutside) click("#toggle");
    await userEvent.keyboard("{Escape}");
    expect(isOpen()).toBe(!onOutside);
    if (!onOutside) click("#toggle");
    expect(isOpen()).toBe(false);
  });
});

describe("keyboard", () => {
  test("arrows move through the enabled items", async () => {
    const {onToggle} = setup();
    $("#toggle").focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(isOpen()).toBe(false);
    await userEvent.keyboard("{ArrowDown}");
    expect(lastToggle(onToggle)).toEqual([true, "keydown"]);
    await shown("#menu");
    expect(activeId()).toBe("toggle");
    await userEvent.keyboard("{ArrowDown}");
    expect(activeId()).toBe("one");
    await userEvent.keyboard("{ArrowDown}");
    expect(activeId()).toBe("three");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(activeId()).toBe("plain");
    await userEvent.keyboard("{ArrowUp}");
    expect(activeId()).toBe("three");
  });

  test("Escape and choosing an item return focus to the toggle", async () => {
    setup();
    $("#toggle").focus();
    for (const key of ["{Escape}", "{Enter}"]) {
      await userEvent.keyboard("{ArrowDown}");
      await shown("#menu");
      await userEvent.keyboard("{ArrowDown}");
      expect(activeId()).toBe("one");
      await userEvent.keyboard(key);
      expect(isOpen()).toBe(false);
      expect(activeId()).toBe("toggle");
    }
  });

  test("Tab closes the menu once it leaves", async () => {
    // Buttons, because Safari's Tab key skips links.
    render(() => (
      <>
        <Dropdown>
          <Dropdown.Toggle id="toggle">Toggle</Dropdown.Toggle>
          <Dropdown.Menu id="menu">
            <Dropdown.Item as="button" id="one" />
            <Dropdown.Item as="button" id="two" />
          </Dropdown.Menu>
        </Dropdown>
        <button id="after">after</button>
      </>
    ));
    $("#toggle").focus();
    await userEvent.keyboard("{ArrowDown}");
    await shown("#menu");
    await userEvent.tab();
    expect(activeId()).toBe("one");
    await wait(20);
    expect(isOpen()).toBe(true);
    await userEvent.tab();
    await userEvent.tab();
    expect(activeId()).toBe("after");
    await expect.poll(isOpen).toBe(false);
  });

  test("text fields in the menu keep their keys", async () => {
    render(() => (
      <Dropdown defaultShow>
        <Dropdown.Toggle id="toggle">Toggle</Dropdown.Toggle>
        <Dropdown.Menu id="menu">
          <input id="field" />
          <Items />
        </Dropdown.Menu>
      </Dropdown>
    ));
    await shown("#menu");
    $("#field").focus();
    await userEvent.keyboard("a b{ArrowDown}");
    expect($<HTMLInputElement>("#field").value).toBe("a b");
    expect(activeId()).toBe("field");
    await userEvent.keyboard("{Escape}");
    expect(isOpen()).toBe(false);
    expect(activeId()).toBe("toggle");
  });

  test.each<[Partial<DropdownProps>, Partial<DropdownMenuProps>, "click" | "key", string]>([
    [{}, {}, "key", "toggle"],
    [{}, {role: "menu"}, "key", "one"],
    [{}, {role: "menu"}, "click", "toggle"],
    [{focusFirstItemOnShow: true}, {}, "click", "one"],
    [{focusFirstItemOnShow: false}, {role: "menu"}, "key", "toggle"],
  ])("first item focus %o %o by %s", async (props, menu, how, expected) => {
    setup(props, {renderOnMount: true, ...menu});
    expect($("#toggle").getAttribute("aria-haspopup")).toBe(menu.role ? "true" : null);
    $("#toggle").focus();
    if (how === "key") await userEvent.keyboard("{ArrowDown}");
    else click("#toggle");
    await shown("#menu");
    await wait(20);
    expect(activeId()).toBe(expected);
  });
});

describe("in a modal", () => {
  function ModalPage(props: {onHide: () => void}) {
    const [show, setShow] = createSignal(false);
    return (
      <>
        <button id="open" onClick={() => setShow(true)}>
          open
        </button>
        <Modal
          show={show()}
          onHide={() => {
            props.onHide();
            setShow(false);
          }}
        >
          <Modal.Body>
            <Dropdown>
              <Dropdown.Toggle id="toggle">Toggle</Dropdown.Toggle>
              <Dropdown.Menu id="menu">
                <Items />
              </Dropdown.Menu>
            </Dropdown>
          </Modal.Body>
        </Modal>
      </>
    );
  }

  test("works by mouse and keyboard, and Escape closes only the menu", async () => {
    const onHide = vi.fn();
    render(() => <ModalPage onHide={onHide} />);
    $("#open").focus();
    await userEvent.keyboard("{Enter}");
    await shown(".modal");
    await userEvent.click($("#toggle"));
    await shown("#menu");
    // It is on top of the modal, not behind it.
    const {x, y, width, height} = $("#one").getBoundingClientRect();
    expect(document.elementFromPoint(x + width / 2, y + height / 2)?.id).toBe("one");
    await userEvent.click($("#one"));
    expect(isOpen()).toBe(false);

    $("#toggle").focus();
    await userEvent.keyboard("{ArrowDown}");
    await shown("#menu");
    await userEvent.keyboard("{ArrowDown}");
    expect(activeId()).toBe("one");
    await userEvent.keyboard("{Escape}");
    expect(isOpen()).toBe(false);
    expect(activeId()).toBe("toggle");
    expect(onHide).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(onHide).toHaveBeenCalledOnce();
  });

  test("a modal opened by an item returns focus to the toggle", async () => {
    const [show, setShow] = createSignal(false);
    render(() => (
      <>
        <Dropdown>
          <Dropdown.Toggle id="toggle">Toggle</Dropdown.Toggle>
          <Dropdown.Menu id="menu">
            <Dropdown.Item id="edit" onClick={() => setShow(true)}>
              Edit
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
        <Modal show={show()} onHide={() => setShow(false)}>
          <input id="field" />
        </Modal>
      </>
    ));
    $("#toggle").focus();
    await userEvent.keyboard("{ArrowDown}");
    await shown("#menu");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await shown(".modal");
    expect(activeId()).toBe("field");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => exists(".modal")).toBe(false);
    expect(activeId()).toBe("toggle");
  });
});

describe("DropdownButton, SplitButton and NavDropdown", () => {
  test("DropdownButton", () => {
    const onSelect = vi.fn();
    render(() => (
      <DropdownButton
        id="toggle"
        class="mine"
        title={<b>Title</b>}
        variant="success"
        size="sm"
        align="end"
        menuVariant="dark"
        menuRole="menu"
        defaultShow
        onSelect={onSelect}
      >
        <Items />
      </DropdownButton>
    ));
    expect(classes(".mine")).toBe("dropdown mine show");
    expect(classes("#toggle")).toBe("btn btn-sm btn-success dropdown-toggle show");
    expect($("#toggle > b").textContent).toBe("Title");
    expect(classes(".dropdown-menu")).toBe(
      "dropdown-menu dropdown-menu-dark dropdown-menu-end show",
    );
    expect($(".dropdown-menu").getAttribute("role")).toBe("menu");
    click("#one");
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("1", expect.any(Event));
  });

  test("DropdownButton as a disabled button, a link, and in a group", () => {
    render(() => (
      <ButtonGroup>
        <Button>1</Button>
        <DropdownButton as={ButtonGroup} class="a" id="a" title="a" disabled bsPrefix="my" />
        <DropdownButton id="b" title="b" href="/b" />
      </ButtonGroup>
    ));
    expect(classes(".a")).toBe("a btn-group dropdown");
    expect($<HTMLButtonElement>("button#a").disabled).toBe(true);
    expect(classes("#a")).toBe("dropdown-toggle my my-primary");
    expect($("a#b").getAttribute("href")).toBe("/b");
  });

  test("SplitButton", () => {
    const onClick = vi.fn();
    render(() => (
      <SplitButton
        id="toggle"
        class="mine"
        title="Title"
        size="lg"
        type="submit"
        toggleLabel="More"
        onClick={onClick}
      >
        <Items />
      </SplitButton>
    ));
    expect(classes(".mine")).toBe("btn-group dropdown mine");
    const [main, toggle] = $(".mine").children;
    expect(main?.className.split(" ").sort().join(" ")).toBe("btn btn-lg btn-primary");
    expect(main?.getAttribute("type")).toBe("submit");
    expect(toggle?.id).toBe("toggle");
    expect(classes("#toggle")).toBe("btn btn-lg btn-primary dropdown-toggle dropdown-toggle-split");
    expect($("#toggle > .visually-hidden").textContent).toBe("More");
    (main as HTMLElement).click();
    flush();
    expect(onClick).toHaveBeenCalledOnce();
    expect(classes(".mine")).toBe("btn-group dropdown mine");
    click("#toggle");
    expect(onClick).toHaveBeenCalledOnce();
    expect(classes(".mine")).toBe("btn-group dropdown mine show");
  });

  test("SplitButton as a link", () => {
    render(() => <SplitButton class="mine" title="x" href="/x" target="_blank" disabled={false} />);
    const link = $(".mine > a.btn");
    expect(link.getAttribute("href")).toBe("/x");
    expect(link.getAttribute("target")).toBe("_blank");
  });

  test("NavDropdown", async () => {
    const onSelect = vi.fn();
    render(() => (
      <Nav as="ul" defaultActiveKey="1" onSelect={onSelect}>
        <NavDropdown as="li" id="toggle" class="mine" title="Title" active tabindex={3}>
          <Items />
        </NavDropdown>
        <NavDropdown id="off-toggle" title="Off" disabled />
      </Nav>
    ));
    expect(classes("li.mine")).toBe("dropdown mine nav-item");
    expect(classes("#toggle")).toBe("active dropdown-toggle nav-link");
    expect($("#toggle").getAttribute("role")).toBe("button");
    expect($("#toggle").getAttribute("tabindex")).toBe("3");
    click("#toggle");
    expect(onSelect).not.toHaveBeenCalled();
    expect(classes("#one")).toBe("active dropdown-item");
    expect($("#one").getAttribute("aria-current")).toBe("true");
    click("#three");
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("#three", expect.any(Event));
    expect(classes("#one")).toBe("dropdown-item");
    expect(classes("li.mine")).toBe("dropdown mine nav-item");
    click("#off-toggle");
    expect(document.querySelectorAll(".show")).toHaveLength(0);

    $("#toggle").focus();
    await userEvent.keyboard(" ");
    expect(classes("li.mine")).toBe("dropdown mine nav-item show");
  });

  test("in a Navbar, Bootstrap's CSS places the menu", () => {
    render(() => (
      <Navbar>
        <Nav>
          <NavDropdown title="Title" defaultShow>
            <Items />
          </NavDropdown>
        </Nav>
      </Navbar>
    ));
    expect($(".dropdown-menu").getAttribute("data-bs-popper")).toBe("static");
    expect($(".dropdown-menu").getAttribute("style")).toBeFalsy();
  });
});

test("can be removed while open", async () => {
  const [present, setPresent] = createSignal(true);
  render(() => (
    <Show when={present()}>
      <Dropdown defaultShow>
        <Dropdown.Toggle>Toggle</Dropdown.Toggle>
        <Dropdown.Menu id="menu">
          <Items />
        </Dropdown.Menu>
      </Dropdown>
    </Show>
  ));
  await shown("#menu");
  setPresent(false);
  flush();
  expect(exists("#menu")).toBe(false);
  await userEvent.keyboard("{Escape}");
});
