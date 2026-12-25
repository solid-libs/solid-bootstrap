import {Container, Nav, Navbar, Stack} from "solid-bootstrap";

export default function Colours() {
  return (
    <Stack gap={3}>
      <Navbar bg="dark" data-bs-theme="dark">
        <Container>
          <Navbar.Brand href="#home">Dark</Navbar.Brand>
          <Nav>
            <Nav.Link href="#a" active>
              Home
            </Nav.Link>
            <Nav.Link href="#b">About</Nav.Link>
          </Nav>
        </Container>
      </Navbar>
      <Navbar bg="primary" data-bs-theme="dark">
        <Container>
          <Navbar.Brand href="#home">Primary</Navbar.Brand>
          <Nav>
            <Nav.Link href="#a" active>
              Home
            </Nav.Link>
            <Nav.Link href="#b">About</Nav.Link>
          </Nav>
        </Container>
      </Navbar>
    </Stack>
  );
}
