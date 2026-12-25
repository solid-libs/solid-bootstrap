import {Nav} from "solid-bootstrap";

export default function Vertical() {
  return (
    <Nav class="flex-column" variant="pills" defaultActiveKey="1">
      <Nav.Link eventKey="1">First</Nav.Link>
      <Nav.Link eventKey="2">Second</Nav.Link>
    </Nav>
  );
}
