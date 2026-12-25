import {Col, Container, Row} from "solid-bootstrap";

export default function Auto() {
  return (
    <Container class="demo-grid">
      <Row>
        <Col>1 of 2</Col>
        <Col>2 of 2</Col>
      </Row>
      <Row>
        <Col>1 of 3</Col>
        <Col xs={6}>2 of 3, half the width</Col>
        <Col>3 of 3</Col>
      </Row>
      <Row>
        <Col xs="auto">As wide as its text</Col>
        <Col>The rest</Col>
      </Row>
    </Container>
  );
}
