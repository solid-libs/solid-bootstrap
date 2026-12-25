import {Nav, Stack} from "solid-bootstrap";

export default function Fill() {
  return (
    <Stack gap={3}>
      <Nav variant="pills" fill defaultActiveKey="1">
        <Nav.Link eventKey="1">Fill</Nav.Link>
        <Nav.Link eventKey="2">Much longer link</Nav.Link>
      </Nav>
      <Nav variant="pills" justify defaultActiveKey="1">
        <Nav.Link eventKey="1">Justify</Nav.Link>
        <Nav.Link eventKey="2">Much longer link</Nav.Link>
      </Nav>
    </Stack>
  );
}
