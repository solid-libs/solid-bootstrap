import {createSignal} from "solid-js";
import {Alert, Button} from "solid-bootstrap";

export default function Dismissible() {
  const [show, setShow] = createSignal(true);
  return (
    <>
      <Alert show={show()} variant="danger" dismissible onClose={setShow}>
        Something went wrong.
      </Alert>
      <Button onClick={() => setShow(true)} disabled={show()}>
        Show it again
      </Button>
    </>
  );
}
