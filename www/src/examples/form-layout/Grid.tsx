import {Col, Form, Row} from "solid-bootstrap";

export default function Grid() {
  return (
    <Form>
      <Row class="g-3">
        <Form.Group as={Col} md={6} controlId="gl-first">
          <Form.Label>First name</Form.Label>
          <Form.Control />
        </Form.Group>
        <Form.Group as={Col} md={6} controlId="gl-last">
          <Form.Label>Last name</Form.Label>
          <Form.Control />
        </Form.Group>
        <Form.Group as={Col} xs={12} controlId="gl-address">
          <Form.Label>Address</Form.Label>
          <Form.Control />
        </Form.Group>
      </Row>
    </Form>
  );
}
