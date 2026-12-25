import {createSignal} from "solid-js";
import {Button, Card, Collapse} from "solid-bootstrap";

export default function Sideways() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button
        aria-expanded={open() ? "true" : "false"}
        aria-controls="side-text"
        onClick={() => setOpen(!open())}
      >
        Sideways
      </Button>
      <div class="mt-3" style={{"min-height": "5rem"}}>
        <Collapse in={open()} dimension="width">
          <div id="side-text">
            <Card body style={{width: "20rem"}}>
              This opens to the side.
            </Card>
          </div>
        </Collapse>
      </div>
    </>
  );
}
