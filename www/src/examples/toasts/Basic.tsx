import {createSignal} from "solid-js";
import {Button, Toast} from "solid-bootstrap";

export default function Basic() {
  const [show, setShow] = createSignal(true);
  return (
    <>
      <Button class="mb-3" onClick={() => setShow(true)}>
        Show the toast
      </Button>
      <Toast show={show()} onClose={() => setShow(false)}>
        <Toast.Header>
          <strong class="me-auto">Mail</strong>
          <small>Just now</small>
        </Toast.Header>
        <Toast.Body>You have a new message.</Toast.Body>
      </Toast>
    </>
  );
}
