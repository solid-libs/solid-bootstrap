import {createSignal} from "solid-js";
import {Button, Card, Collapse} from "solid-bootstrap";

export default function WithCollapse() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button
        aria-expanded={open() ? "true" : "false"}
        aria-controls="more-text"
        onClick={() => setOpen(!open())}
      >
        Details
      </Button>
      <Collapse in={open()}>
        <div id="more-text">
          <Card body class="mt-3">
            The details, which slide open.
          </Card>
        </div>
      </Collapse>
    </>
  );
}
