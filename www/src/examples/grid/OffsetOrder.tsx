import {Col, Container, Row} from "solid-bootstrap";

export default function OffsetOrder() {
  return (
    <Container class="demo-grid">
      <Row>
        <Col md={4}>md=4</Col>
        <Col md={{span: 4, offset: 4}}>md=4, offset 4</Col>
      </Row>
      <Row>
        <Col xs={{order: "last"}}>First in the code, but last</Col>
        <Col>Second in the code</Col>
      </Row>
    </Container>
  );
}
