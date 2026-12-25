import {createSignal} from "solid-js";
import {Button, Overlay} from "solid-bootstrap";

export default function Custom() {
  const [show, setShow] = createSignal(false);
  const [target, setTarget] = createSignal<HTMLElement>();
  return (
    <>
      <Button ref={setTarget} onClick={() => setShow(!show())}>
        Toggle
      </Button>
      <Overlay show={show()} target={target} placement="right" offset={[0, 8]}>
        {(overlay) => (
          <div
            ref={overlay.ref}
            class={[overlay.class, "bg-warning text-dark rounded p-2"]}
            style={overlay.style}
          >
            Any element you like
          </div>
        )}
      </Overlay>
    </>
  );
}
