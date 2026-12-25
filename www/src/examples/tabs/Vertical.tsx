import {Col, Nav, Row, Tab} from "solid-bootstrap";

export default function Vertical() {
  return (
    <Tab.Container defaultActiveKey="first">
      <Row>
        <Col sm={3}>
          <Nav variant="pills" class="flex-column">
            <Nav.Link eventKey="first">First</Nav.Link>
            <Nav.Link eventKey="second">Second</Nav.Link>
          </Nav>
        </Col>
        <Col sm={9}>
          <Tab.Content>
            <Tab.Pane eventKey="first">The first pane.</Tab.Pane>
            <Tab.Pane eventKey="second">The second pane.</Tab.Pane>
          </Tab.Content>
        </Col>
      </Row>
    </Tab.Container>
  );
}
