import {Col, Form, Row} from "solid-bootstrap";

export default function Horizontal() {
  return (
    <Form>
      <Form.Group as={Row} class="mb-3" controlId="hl-email">
        <Form.Label column sm={3}>
          Email
        </Form.Label>
        <Col sm={9}>
          <Form.Control type="email" />
        </Col>
      </Form.Group>
      <Form.Group as={Row} controlId="hl-password">
        <Form.Label column sm={3}>
          Password
        </Form.Label>
        <Col sm={9}>
          <Form.Control type="password" autocomplete="off" />
        </Col>
      </Form.Group>
    </Form>
  );
}
