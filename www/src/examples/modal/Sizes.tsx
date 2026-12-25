import {createSignal} from "solid-js";
import {Button, Modal, Stack} from "solid-bootstrap";

export default function Sizes() {
  const [size, setSize] = createSignal<"sm" | "lg" | "xl">("sm");
  const [show, setShow] = createSignal(false);
  const open = (size: "sm" | "lg" | "xl") => {
    setSize(size);
    setShow(true);
  };
  return (
    <>
      <Stack direction="horizontal" gap={2}>
        <Button onClick={() => open("sm")}>Small</Button>
        <Button onClick={() => open("lg")}>Large</Button>
        <Button onClick={() => open("xl")}>Extra large</Button>
      </Stack>
      <Modal
        show={show()}
        onHide={() => setShow(false)}
        size={size()}
        aria-label="A modal of another size"
      >
        <Modal.Header closeButton />
        <Modal.Body>This one is {size()}.</Modal.Body>
      </Modal>
    </>
  );
}
