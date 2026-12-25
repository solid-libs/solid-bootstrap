import {Card, CardGroup} from "solid-bootstrap";

export default function Group() {
  return (
    <CardGroup>
      <Card body>One</Card>
      <Card body bg="primary">
        Two
      </Card>
      <Card body>Three</Card>
    </CardGroup>
  );
}
