import {createSignal} from "solid-js";
import {Button, Modal} from "solid-bootstrap";

export default function Nested() {
  const [first, setFirst] = createSignal(false);
  const [second, setSecond] = createSignal(false);
  return (
    <>
      <Button onClick={() => setFirst(true)}>Open the first</Button>
      <Modal show={first()} onHide={() => setFirst(false)} aria-label="First">
        <Modal.Header closeButton>The first modal</Modal.Header>
        <Modal.Body>
          <Button onClick={() => setSecond(true)}>Open the second</Button>
        </Modal.Body>
      </Modal>
      <Modal show={second()} onHide={() => setSecond(false)} size="sm" centered aria-label="Second">
        <Modal.Header closeButton>The second modal</Modal.Header>
        <Modal.Body>Escape closes only this one.</Modal.Body>
      </Modal>
    </>
  );
}
