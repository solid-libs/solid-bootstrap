import {createSignal} from "solid-js";
import {Button, Modal} from "solid-bootstrap";

export default function StaticBackdrop() {
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Open</Button>
      <Modal
        show={show()}
        onHide={() => setShow(false)}
        backdrop="static"
        keyboard={false}
        aria-label="Static backdrop"
      >
        <Modal.Body>Clicking outside and pressing Escape do nothing.</Modal.Body>
        <Modal.Footer>
          <Button onClick={() => setShow(false)}>Close</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
