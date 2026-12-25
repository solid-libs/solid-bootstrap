import {Accordion} from "solid-bootstrap";

export default function AlwaysOpen() {
  return (
    <Accordion alwaysOpen flush defaultActiveKey={["a", "b"]}>
      <Accordion.Item eventKey="a">
        <Accordion.Header>First</Accordion.Header>
        <Accordion.Body>Opening another leaves this open.</Accordion.Body>
      </Accordion.Item>
      <Accordion.Item eventKey="b">
        <Accordion.Header>Second</Accordion.Header>
        <Accordion.Body>Both start open.</Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
}
