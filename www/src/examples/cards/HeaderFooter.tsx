import {Card} from "solid-bootstrap";

export default function HeaderFooter() {
  return (
    <Card border="primary" class="text-center">
      <Card.Header as="h5">Featured</Card.Header>
      <Card.Body>
        <Card.Text>A card with a header, a footer and a coloured border.</Card.Text>
      </Card.Body>
      <Card.Footer class="text-body-secondary">Two days ago</Card.Footer>
    </Card>
  );
}
