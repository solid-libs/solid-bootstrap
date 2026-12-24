import {createSignal, Errored, flush, For} from "solid-js";
import {describe, expect, test, vi} from "vitest";
import {userEvent} from "vitest/browser";
import {Nav, NavLink, Tab, TabContent, Tabs, type TabsProps} from "../src/index.js";
import {$, exists, render} from "./utils.js";

const tab = (key: string | number) => $(`#t-tab-${key}`);
const pane = (key: string | number) => $(`#t-pane-${key}`);
const setup = (props: Partial<TabsProps> = {}) =>
  render(() => (
    <Tabs id="t" {...props}>
      <Tab eventKey={1} title="One" class="mine">
        first
      </Tab>
      <Tab eventKey={2} title={<b>Two</b>} tabClass="tc" tabAttrs={{"data-x": "1"}}>
        second
      </Tab>
      <Tab eventKey={3} title="Three" disabled>
        third
      </Tab>
      <Tab eventKey={4} title="Four">
        fourth
      </Tab>
    </Tabs>
  ));

describe("Tabs", () => {
  test("markup, with the first tab active by default", () => {
    setup();
    const list = $("ul#t.nav.nav-tabs[role=tablist]");
    expect(
      list.querySelectorAll("li.nav-item[role=presentation] > button.nav-link[role=tab]"),
    ).toHaveLength(4);
    expect(tab(1).classList).toContain("active");
    expect(tab(1).getAttribute("aria-selected")).toBe("true");
    expect(tab(1).getAttribute("aria-controls")).toBe("t-pane-1");
    expect(tab(1).getAttribute("data-rr-ui-event-key")).toBe("1");
    expect(tab(1).tabIndex).toBe(0);
    expect(tab(2).getAttribute("aria-selected")).toBe("false");
    expect(tab(2).tabIndex).toBe(-1);
    expect(tab(2).className).toBe("tc nav-link");
    expect(tab(2).dataset.x).toBe("1");
    expect(tab(2).innerHTML).toBe("<b>Two</b>");
    expect(tab(3).matches(".disabled:disabled")).toBe(true);
    expect(pane(1).className).toBe("mine tab-pane active fade show");
    expect(pane(1).getAttribute("role")).toBe("tabpanel");
    expect(pane(1).getAttribute("aria-labelledby")).toBe("t-tab-1");
    expect(getComputedStyle(pane(2)).display).toBe("none");
  });
  test("click selects, disabled does not", async () => {
    const onSelect = vi.fn();
    setup({defaultActiveKey: 2, onSelect});
    expect(tab(2).classList).toContain("active");
    await userEvent.click(tab(4));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("4", expect.any(Event));
    expect(pane(4).classList).toContain("active");
    expect(pane(2).classList).not.toContain("active");
    await expect.poll(() => getComputedStyle(pane(4)).opacity).toBe("1");
    tab(3).click();
    expect(onSelect).toHaveBeenCalledOnce();
  });
  test("controlled: only the parent changes it", async () => {
    const [key, setKey] = createSignal<string | number>(1);
    const onSelect = vi.fn();
    render(() => (
      <Tabs id="t" activeKey={key()} onSelect={onSelect}>
        <Tab eventKey={1} title="One" />
        <Tab eventKey={2} title="Two" />
      </Tabs>
    ));
    await userEvent.click(tab(2));
    expect(onSelect).toHaveBeenCalledWith("2", expect.any(Event));
    expect(tab(1).classList).toContain("active");
    setKey("2");
    flush();
    expect(tab(2).classList).toContain("active");
  });
  test("arrow keys, Home and End skip disabled tabs and wrap", async () => {
    setup();
    tab(1).focus();
    const press = async (key: string) => {
      await userEvent.keyboard(`{${key}}`);
      return document.activeElement?.id;
    };
    expect(await press("ArrowRight")).toBe("t-tab-2");
    expect(await press("ArrowDown")).toBe("t-tab-4");
    expect(await press("ArrowRight")).toBe("t-tab-1");
    expect(await press("ArrowLeft")).toBe("t-tab-4");
    expect(await press("Home")).toBe("t-tab-1");
    expect(await press("End")).toBe("t-tab-4");
    expect(pane(4).classList).toContain("active");
  });
  test("Nav options and no transition", () => {
    setup({variant: "pills", fill: true, justify: true, class: "c", transition: false});
    expect($("#t").className).toBe("c nav nav-pills nav-fill nav-justified");
    expect(pane(1).className).toBe("mine tab-pane active");
  });
  test("mountOnEnter and unmountOnExit", async () => {
    setup({mountOnEnter: true, unmountOnExit: true});
    expect(document.querySelectorAll(".tab-pane")).toHaveLength(1);
    expect(tab(2).hasAttribute("aria-controls")).toBe(false);
    await userEvent.click(tab(2));
    await expect.poll(() => exists("#t-pane-1")).toBe(false);
    expect(pane(2).textContent).toBe("second");
    expect(tab(2).getAttribute("aria-controls")).toBe("t-pane-2");
    await userEvent.click(tab(1));
    await expect.poll(() => document.querySelector("#t-pane-1.show")?.textContent).toBe("first");
  });
  test("tabs can be added and removed, and may have no title", () => {
    const [keys, setKeys] = createSignal(["a", "b"]);
    render(() => (
      <Tabs id="t">
        <For each={keys()}>
          {(key) => (
            <Tab eventKey={key} title={key}>
              {key} pane
            </Tab>
          )}
        </For>
        <Tab eventKey="untitled" title={undefined}>
          no button
        </Tab>
      </Tabs>
    ));
    expect(document.querySelectorAll("[role=tab]")).toHaveLength(2);
    expect(document.querySelectorAll(".tab-pane")).toHaveLength(3);
    const kept = tab("b");
    setKeys(["b", "c"]);
    flush();
    expect(tab("b")).toBe(kept);
    expect(kept.classList).toContain("active");
    expect(pane("c").textContent).toBe("c pane");
  });
  test("tabs inside a pane are independent", async () => {
    render(() => (
      <Tabs id="t">
        <Tab eventKey={1} title="One">
          <Tabs id="u">
            <Tab eventKey={1} title="u1" />
            <Tab eventKey={2} title="u2" />
          </Tabs>
        </Tab>
        <Tab eventKey={2} title="Two" />
      </Tabs>
    ));
    await userEvent.click($("#u-tab-2"));
    expect($("#u-tab-2").classList).toContain("active");
    expect(tab(1).classList).toContain("active");
  });
  test("Tab outside Tabs throws", () => {
    render(() => (
      <Errored fallback={(error) => <p id="error">{String(error())}</p>}>
        <Tab eventKey={1} title="x" />
      </Errored>
    ));
    expect($("#error").textContent).toMatch(/child of <Tabs>/);
  });
});

test("Tab.Container with a custom layout", async () => {
  render(() => (
    <Tab.Container id="t" defaultActiveKey="#a" transition={false}>
      <Nav variant="pills">
        <Nav.Item>
          <Nav.Link href="#a">A</Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="b">B</Nav.Link>
        </Nav.Item>
      </Nav>
      <Tab.Content id="content">
        <Tab.Pane eventKey="#a">a</Tab.Pane>
        <Tab.Pane eventKey="b">b</Tab.Pane>
      </Tab.Content>
    </Tab.Container>
  ));
  expect($(".nav").getAttribute("role")).toBe("tablist");
  expect($(".tab-pane.active").textContent).toBe("a");
  await userEvent.click($("#t-tab-b"));
  expect($(".tab-pane.active").textContent).toBe("b");
  expect($("#content").className).toBe("tab-content");
});

describe("Nav", () => {
  test("active by key or href, and onSelect", async () => {
    const onSelect = vi.fn();
    render(() => (
      <Nav id="n" variant="underline" defaultActiveKey="#one" onSelect={onSelect}>
        <Nav.Link href="#one">1</Nav.Link>
        <Nav.Link eventKey={2}>
          <span id="two">2</span>
        </Nav.Link>
        <Nav.Link eventKey={3} disabled>
          3
        </Nav.Link>
      </Nav>
    ));
    const links = $("#n").children;
    expect($("#n").tagName).toBe("DIV");
    expect($("#n").hasAttribute("role")).toBe(false);
    expect(links[0]!.className).toBe("nav-link active");
    expect(links[0]!.hasAttribute("role")).toBe(false);
    expect(links[1]!.getAttribute("role")).toBe("button");
    await userEvent.click($("#two"));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("2", expect.any(Event));
    expect(links[1]!.classList).toContain("active");
    (links[2] as HTMLElement).click();
    expect(onSelect).toHaveBeenCalledOnce();
  });
  test("role=tablist gives links the tab role", () => {
    render(() => (
      <Nav id="n" role="tablist">
        <Nav.Link>1</Nav.Link>
        <Nav.Link>2</Nav.Link>
      </Nav>
    ));
    expect(document.querySelectorAll("#n > a[role=tab]")).toHaveLength(2);
  });
  test("NavLink on its own, Nav.Item as, TabContent", () => {
    render(() => (
      <>
        <NavLink id="l" role="tab" active href="/x" title="t">
          x
        </NavLink>
        <Nav.Item as="section" class="a b" />
        <TabContent id="c" />
      </>
    ));
    expect($("#l").getAttribute("aria-selected")).toBe("true");
    expect($("#l").getAttribute("href")).toBe("/x");
    expect($("section").className).toBe("a b nav-item");
    expect($("#c").tagName).toBe("DIV");
  });
});
