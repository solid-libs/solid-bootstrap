import {createSignal} from "solid-js";
import {Accordion, type AccordionEventKey, Button} from "solid-bootstrap";

export default function Controlled() {
  const [open, setOpen] = createSignal<AccordionEventKey>("one");
  return (
    <>
      <Button class="mb-3" onClick={() => setOpen(null)}>
        Close all
      </Button>
      <Accordion activeKey={open()} onSelect={setOpen}>
        <Accordion.Item eventKey="one">
          <Accordion.Header>One</Accordion.Header>
          <Accordion.Body>The first item.</Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="two">
          <Accordion.Header>Two</Accordion.Header>
          <Accordion.Body>The second item.</Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </>
  );
}
