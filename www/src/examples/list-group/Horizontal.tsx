import {ListGroup} from "solid-bootstrap";

export default function Horizontal() {
  return (
    <ListGroup horizontal="md">
      <ListGroup.Item>These are</ListGroup.Item>
      <ListGroup.Item>side by side</ListGroup.Item>
      <ListGroup.Item>on wide screens</ListGroup.Item>
    </ListGroup>
  );
}
