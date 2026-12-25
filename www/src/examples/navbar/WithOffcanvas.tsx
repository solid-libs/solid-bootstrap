import {Container, Nav, Navbar, Offcanvas} from "solid-bootstrap";

export default function WithOffcanvas() {
  return (
    <Navbar expand="xl" bg="body-tertiary" collapseOnSelect>
      <Container fluid>
        <Navbar.Brand href="#home">My site</Navbar.Brand>
        <Navbar.Toggle />
        <Navbar.Offcanvas placement="end" aria-labelledby="navbar-menu-title">
          <Offcanvas.Header closeButton>
            <Offcanvas.Title id="navbar-menu-title">Menu</Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>
            <Nav class="ms-auto">
              <Nav.Link href="#news">News</Nav.Link>
              <Nav.Link href="#about">About</Nav.Link>
            </Nav>
          </Offcanvas.Body>
        </Navbar.Offcanvas>
      </Container>
    </Navbar>
  );
}
