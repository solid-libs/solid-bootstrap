import {Nav} from "solid-bootstrap";

export default function Basic() {
  return (
    <Nav defaultActiveKey="#home" as="ul">
      <Nav.Item as="li">
        <Nav.Link href="#home">Home</Nav.Link>
      </Nav.Item>
      <Nav.Item as="li">
        <Nav.Link href="#news">News</Nav.Link>
      </Nav.Item>
      <Nav.Item as="li">
        <Nav.Link href="#old" disabled>
          Disabled
        </Nav.Link>
      </Nav.Item>
    </Nav>
  );
}
