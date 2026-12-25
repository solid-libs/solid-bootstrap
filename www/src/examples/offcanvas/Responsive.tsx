import {createSignal} from "solid-js";
import {Button, Offcanvas} from "solid-bootstrap";

export default function Responsive() {
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Button class="d-xl-none" onClick={() => setShow(true)}>
        Open the panel
      </Button>
      <Offcanvas
        show={show()}
        onHide={() => setShow(false)}
        responsive="xl"
        aria-label="A responsive panel"
      >
        <Offcanvas.Header closeButton />
        <Offcanvas.Body>In the page from 1200 pixels, and a panel below that.</Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
