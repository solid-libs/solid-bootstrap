import "flatpickr/dist/flatpickr.css";
import flatpickr from "flatpickr";
import {createSignal, For, onSettled} from "solid-js";
import type {JSX} from "@solidjs/web";
import {Button, Modal, OverlayTrigger, Popover, Tab, Tabs, Tooltip} from "solid-bootstrap";

// A place to try components by hand. The documentation site replaces it in phase 4.

export function App() {
  return (
    <main class="container py-4">
      <h1 class="mb-4">solid-bootstrap playground</h1>
      <Example title="Button">
        <Buttons />
      </Example>
      <Example title="Modal">
        <Modals />
      </Example>
      <Example title="Tabs">
        <Tabs defaultActiveKey="home">
          <Tab eventKey="home" title="Home" class="p-3">
            Home pane
          </Tab>
          <Tab eventKey="profile" title={<em>Profile</em>} class="p-3">
            Profile pane
          </Tab>
          <Tab eventKey="contact" title="Contact" disabled>
            Contact pane
          </Tab>
        </Tabs>
      </Example>
      <Example title="OverlayTrigger">
        <Overlays />
      </Example>
    </main>
  );
}

function Example(props: {title: string; children: JSX.Element}) {
  return (
    <section class="mb-5">
      <h2 class="h4">{props.title}</h2>
      {props.children}
    </section>
  );
}

function Buttons() {
  const [count, setCount] = createSignal(0);
  return (
    <div class="d-flex flex-wrap gap-2">
      <Button onClick={() => setCount((value) => value + 1)}>Clicked {count()} times</Button>
      <Button variant="outline-secondary" size="sm">
        Small
      </Button>
      <Button variant="success" active>
        Active
      </Button>
      <Button disabled>Disabled</Button>
      <Button href="#link" variant="link">
        Link
      </Button>
    </div>
  );
}

function DateField() {
  let input!: HTMLInputElement;
  onSettled(() => {
    const picker = flatpickr(input) as flatpickr.Instance;
    return () => picker.destroy();
  });
  return <input id="date" class="form-control" ref={(node) => (input = node)} />;
}

function Modals() {
  const [show, setShow] = createSignal(false);
  const [nested, setNested] = createSignal(false);
  const hide = () => setShow(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Open modal</Button>
      <Modal show={show()} onHide={hide} aria-labelledby="modal-title">
        <Modal.Header closeButton>
          <Modal.Title id="modal-title">Pick a date</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <label class="form-label" for="date">
            Date picker attached to the page body
          </label>
          <DateField />
          <OverlayTrigger overlay={<Tooltip>A tooltip in a modal</Tooltip>}>
            <Button class="mt-3" variant="secondary">
              Hover me
            </Button>
          </OverlayTrigger>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setNested(true)}>
            Open another
          </Button>
          <Button onClick={hide}>Save</Button>
        </Modal.Footer>
      </Modal>
      <Modal show={nested()} onHide={() => setNested(false)} size="sm" centered backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Static backdrop</Modal.Title>
        </Modal.Header>
        <Modal.Body>Clicking outside does not close this one.</Modal.Body>
      </Modal>
    </>
  );
}

function Overlays() {
  return (
    <div class="d-flex flex-wrap gap-2">
      <For each={["top", "right", "bottom", "left"] as const}>
        {(placement) => (
          <OverlayTrigger placement={placement} overlay={<Tooltip>Tooltip on {placement}</Tooltip>}>
            <Button variant="secondary">{placement}</Button>
          </OverlayTrigger>
        )}
      </For>
      <OverlayTrigger
        trigger="click"
        placement="right"
        rootClose
        overlay={
          <Popover>
            <Popover.Header>Popover</Popover.Header>
            <Popover.Body>Click outside or press Escape to close.</Popover.Body>
          </Popover>
        }
      >
        <Button variant="success">Popover</Button>
      </OverlayTrigger>
    </div>
  );
}
