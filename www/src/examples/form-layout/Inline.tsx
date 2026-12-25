import {Button, Col, Form, Row} from "solid-bootstrap";

export default function Inline() {
  return (
    <Form>
      <Row class="align-items-center g-2">
        <Col xs="auto">
          <Form.Control placeholder="Name" aria-label="Your name" />
        </Col>
        <Col xs="auto">
          <Form.Check label="Remember me" />
        </Col>
        <Col xs="auto">
          <Button>Send</Button>
        </Col>
      </Row>
    </Form>
  );
}
