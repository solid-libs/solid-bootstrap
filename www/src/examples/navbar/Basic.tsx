import {Container, Nav, Navbar, NavDropdown} from "solid-bootstrap";

export default function Basic() {
  return (
    <Navbar expand="lg" bg="body-tertiary" collapseOnSelect>
      <Container>
        <Navbar.Brand href="#home">My site</Navbar.Brand>
        <Navbar.Toggle />
        <Navbar.Collapse>
          <Nav defaultActiveKey="#news" class="me-auto">
            <Nav.Link href="#news">News</Nav.Link>
            <Nav.Link href="#about">About</Nav.Link>
            <NavDropdown title="More">
              <NavDropdown.Item href="#help">Help</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item href="#contact">Contact</NavDropdown.Item>
            </NavDropdown>
          </Nav>
          <Navbar.Text>Signed in as Sam</Navbar.Text>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
