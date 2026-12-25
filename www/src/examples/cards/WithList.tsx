import {Card, ListGroup} from "solid-bootstrap";

export default function WithList() {
  return (
    <Card style={{width: "18rem"}}>
      <Card.Header>Shopping</Card.Header>
      <ListGroup variant="flush">
        <ListGroup.Item>Bread</ListGroup.Item>
        <ListGroup.Item>Milk</ListGroup.Item>
      </ListGroup>
    </Card>
  );
}
