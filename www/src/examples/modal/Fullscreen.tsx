import {createSignal} from "solid-js";
import {Button, Modal} from "solid-bootstrap";

export default function Fullscreen() {
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Open full screen</Button>
      <Modal show={show()} onHide={() => setShow(false)} fullscreen aria-label="Full screen">
        <Modal.Header closeButton />
        <Modal.Body>
          Use fullscreen="md-down" to fill only screens narrower than that breakpoint.
        </Modal.Body>
      </Modal>
    </>
  );
}
