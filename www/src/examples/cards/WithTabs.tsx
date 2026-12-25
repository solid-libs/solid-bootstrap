import {Card, Nav, Tab} from "solid-bootstrap";

export default function WithTabs() {
  return (
    <Tab.Container defaultActiveKey="first">
      <Card>
        <Card.Header>
          <Nav variant="tabs">
            <Nav.Item>
              <Nav.Link eventKey="first">First</Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link eventKey="second">Second</Nav.Link>
            </Nav.Item>
          </Nav>
        </Card.Header>
        <Card.Body>
          <Tab.Content>
            <Tab.Pane eventKey="first">The first pane.</Tab.Pane>
            <Tab.Pane eventKey="second">The second pane.</Tab.Pane>
          </Tab.Content>
        </Card.Body>
      </Card>
    </Tab.Container>
  );
}
