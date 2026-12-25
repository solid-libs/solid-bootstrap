import {Accordion} from "solid-bootstrap";

export default function Basic() {
  return (
    <Accordion defaultActiveKey="delivery">
      <Accordion.Item eventKey="delivery">
        <Accordion.Header>How long does delivery take?</Accordion.Header>
        <Accordion.Body>Two or three days.</Accordion.Body>
      </Accordion.Item>
      <Accordion.Item eventKey="returns">
        <Accordion.Header>Can I return something?</Accordion.Header>
        <Accordion.Body>Yes, within a month.</Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
}
