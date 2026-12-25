import {createSignal} from "solid-js";
import {Button, Offcanvas} from "solid-bootstrap";

export default function Scroll() {
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Button onClick={() => setShow(!show())}>Open and keep using the page</Button>
      <Offcanvas
        show={show()}
        onHide={() => setShow(false)}
        scroll
        backdrop={false}
        aria-label="A side panel"
      >
        <Offcanvas.Header closeButton />
        <Offcanvas.Body>The page behind still scrolls.</Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
