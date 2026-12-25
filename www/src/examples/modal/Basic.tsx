import {createSignal} from "solid-js";
import {Button, Modal} from "solid-bootstrap";

export default function Basic() {
  const [show, setShow] = createSignal(false);
  const close = () => setShow(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Open the modal</Button>
      <Modal show={show()} onHide={close} aria-labelledby="basic-title">
        <Modal.Header closeButton>
          <Modal.Title id="basic-title">Delete this file?</Modal.Title>
        </Modal.Header>
        <Modal.Body>You cannot undo this.</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" onClick={close}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
