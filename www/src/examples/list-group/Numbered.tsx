import {ListGroup} from "solid-bootstrap";

export default function Numbered() {
  return (
    <ListGroup as="ol" numbered variant="flush">
      <ListGroup.Item as="li">Mix</ListGroup.Item>
      <ListGroup.Item as="li">Bake</ListGroup.Item>
    </ListGroup>
  );
}
