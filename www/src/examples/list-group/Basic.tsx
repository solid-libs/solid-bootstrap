import {ListGroup} from "solid-bootstrap";

export default function Basic() {
  return (
    <ListGroup>
      <ListGroup.Item>Bread</ListGroup.Item>
      <ListGroup.Item active>Milk</ListGroup.Item>
      <ListGroup.Item disabled>Eggs</ListGroup.Item>
      <ListGroup.Item variant="success">Tea</ListGroup.Item>
    </ListGroup>
  );
}
