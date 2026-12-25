import {createSignal, For} from "solid-js";
import {Button, Modal} from "solid-bootstrap";

export default function Centered() {
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Open a long modal</Button>
      <Modal show={show()} onHide={() => setShow(false)} centered scrollable aria-label="Terms">
        <Modal.Header closeButton />
        <Modal.Body>
          <For each={Array.from({length: 30}, (_, index) => index + 1)}>
            {(line) => <p>Line {line}</p>}
          </For>
        </Modal.Body>
      </Modal>
    </>
  );
}
