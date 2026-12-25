import {createSignal} from "solid-js";
import {Button, Toast, ToastContainer} from "solid-bootstrap";

export default function Autohide() {
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Save</Button>
      <ToastContainer position="bottom-end" containerPosition="fixed" class="p-3">
        <Toast show={show()} autohide delay={3000} onClose={() => setShow(false)} bg="success">
          <Toast.Body class="text-white">Saved. This disappears after three seconds.</Toast.Body>
        </Toast>
      </ToastContainer>
    </>
  );
}
