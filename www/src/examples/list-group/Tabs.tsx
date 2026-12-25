import {Col, ListGroup, Row, Tab} from "solid-bootstrap";

export default function Tabs() {
  return (
    <Tab.Container defaultActiveKey="home">
      <Row>
        <Col sm={4}>
          <ListGroup>
            <ListGroup.Item action eventKey="home">
              Home
            </ListGroup.Item>
            <ListGroup.Item action eventKey="work">
              Work
            </ListGroup.Item>
          </ListGroup>
        </Col>
        <Col sm={8}>
          <Tab.Content>
            <Tab.Pane eventKey="home">The home pane.</Tab.Pane>
            <Tab.Pane eventKey="work">The work pane.</Tab.Pane>
          </Tab.Content>
        </Col>
      </Row>
    </Tab.Container>
  );
}
