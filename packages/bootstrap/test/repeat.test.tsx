import {createSignal, flush} from "solid-js";
import type {JSX} from "@solidjs/web";
import {expect, test} from "vitest";
import {
  Accordion,
  Collapse,
  Dropdown,
  Fade,
  Modal,
  Navbar,
  Offcanvas,
  Overlay,
  Tab,
  Tabs,
  Toast,
  Tooltip,
} from "../src/index.js";
import {render, wait} from "./utils.js";

// Solid reports effects that feed themselves or each other only after several rounds, so single
// uses do not show them. `setup.ts` fails the test on any report.
const cases: [string, (show: () => boolean, set: (show: boolean) => void) => JSX.Element][] = [
  [
    "Accordion",
    (show) => (
      <Accordion activeKey={show() ? "a" : null}>
        <Accordion.Item eventKey="a">
          <Accordion.Header>header</Accordion.Header>
          <Accordion.Body>body</Accordion.Body>
        </Accordion.Item>
      </Accordion>
    ),
  ],
  [
    "Collapse",
    (show) => (
      <Collapse in={show()} mountOnEnter unmountOnExit>
        <p>x</p>
      </Collapse>
    ),
  ],
  [
    "Dropdown",
    (show, set) => (
      <Dropdown show={show()} onToggle={set}>
        <Dropdown.Toggle>toggle</Dropdown.Toggle>
        <Dropdown.Menu>
          <Dropdown.Item>item</Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    ),
  ],
  [
    "Fade",
    (show) => (
      <Fade in={show()}>
        <p>x</p>
      </Fade>
    ),
  ],
  ["Modal", (show) => <Modal show={show()}>x</Modal>],
  [
    "Navbar.Collapse",
    (show) => (
      <Navbar expanded={show()}>
        <Navbar.Collapse>x</Navbar.Collapse>
      </Navbar>
    ),
  ],
  ["Offcanvas", (show) => <Offcanvas show={show()}>x</Offcanvas>],
  [
    "Offcanvas in place",
    (show) => (
      <Offcanvas renderStaticNode show={show()}>
        x
      </Offcanvas>
    ),
  ],
  [
    "Overlay",
    (show) => (
      <Overlay show={show()} target={() => document.body} placement="bottom">
        <Tooltip>x</Tooltip>
      </Overlay>
    ),
  ],
  [
    "Tabs",
    (show) => (
      <Tabs activeKey={show() ? "a" : "b"}>
        <Tab eventKey="a" title="a">
          a
        </Tab>
        <Tab eventKey="b" title="b">
          b
        </Tab>
      </Tabs>
    ),
  ],
  ["Toast", (show) => <Toast show={show()}>x</Toast>],
];

test.each(cases)("%s opens and closes many times", async (_, ui) => {
  const [show, setShow] = createSignal(false);
  const {host} = render(() => (
    <>
      <style>{"* { transition-duration: 10ms !important }"}</style>
      {ui(show, setShow)}
    </>
  ));
  for (let round = 0; round < 8; round += 1) {
    setShow(round % 2 === 0);
    flush();
    await wait(60);
  }
  expect(host.isConnected).toBe(true);
});
