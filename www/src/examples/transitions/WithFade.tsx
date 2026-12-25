import {createSignal} from "solid-js";
import {Button, Fade} from "solid-bootstrap";

export default function WithFade() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button onClick={() => setOpen(!open())}>Fade</Button>
      <Fade in={open()}>
        <p class="mt-3 mb-0">Now you see it.</p>
      </Fade>
    </>
  );
}
