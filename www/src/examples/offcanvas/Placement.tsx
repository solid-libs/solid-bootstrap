import {createSignal, For} from "solid-js";
import {Button, Offcanvas, Stack} from "solid-bootstrap";

export default function Placement() {
  const placements = ["start", "end", "top", "bottom"] as const;
  const [placement, setPlacement] = createSignal<(typeof placements)[number]>("start");
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Stack direction="horizontal" gap={2}>
        <For each={placements}>
          {(name) => (
            <Button
              onClick={() => {
                setPlacement(name);
                setShow(true);
              }}
            >
              {name}
            </Button>
          )}
        </For>
      </Stack>
      <Offcanvas
        show={show()}
        onHide={() => setShow(false)}
        placement={placement()}
        aria-label="A panel"
      >
        <Offcanvas.Header closeButton />
        <Offcanvas.Body>From the {placement()}.</Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
