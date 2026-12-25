import {createSignal} from "solid-js";
import {Button, Offcanvas} from "solid-bootstrap";

export default function Basic() {
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Open the panel</Button>
      <Offcanvas show={show()} onHide={() => setShow(false)} aria-labelledby="panel-title">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title id="panel-title">Settings</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>Anything can go here.</Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
