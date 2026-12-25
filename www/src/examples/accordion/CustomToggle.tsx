import type {JSX} from "@solidjs/web";
import {Accordion, Button, Card, useAccordionButton} from "solid-bootstrap";

export default function CustomToggle() {
  return (
    <Accordion>
      <Card>
        <Card.Header>
          <Toggle eventKey="0">Show the details</Toggle>
        </Card.Header>
        <Accordion.Collapse eventKey="0" id="custom-details">
          <Card.Body>The details.</Card.Body>
        </Accordion.Collapse>
      </Card>
    </Accordion>
  );
}

function Toggle(props: {eventKey: string; children: JSX.Element}) {
  const toggle = useAccordionButton(() => props.eventKey);
  return (
    <Button size="sm" aria-controls="custom-details" onClick={toggle}>
      {props.children}
    </Button>
  );
}
