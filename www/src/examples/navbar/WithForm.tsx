import {Button, Container, Form, Navbar} from "solid-bootstrap";

export default function WithForm() {
  return (
    <Navbar bg="body-tertiary">
      <Container>
        <Navbar.Brand>Search</Navbar.Brand>
        <Form class="d-flex" onSubmit={(event) => event.preventDefault()}>
          <Form.Control type="search" placeholder="Search" aria-label="Search" class="me-2" />
          <Button type="submit" variant="outline-success">
            Go
          </Button>
        </Form>
      </Container>
    </Navbar>
  );
}
