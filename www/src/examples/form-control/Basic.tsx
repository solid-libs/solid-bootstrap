import {Form, Stack} from "solid-bootstrap";

export default function Basic() {
  return (
    <Stack gap={3}>
      <Form.Group controlId="fc-name">
        <Form.Label>Name</Form.Label>
        <Form.Control placeholder="Sam" />
      </Form.Group>
      <Form.Group controlId="fc-text">
        <Form.Label>Message</Form.Label>
        <Form.Control as="textarea" rows={3} />
      </Form.Group>
      <Form.Group controlId="fc-file">
        <Form.Label>Picture</Form.Label>
        <Form.Control type="file" />
      </Form.Group>
      <Form.Group controlId="fc-color">
        <Form.Label>Colour</Form.Label>
        <Form.Control type="color" value="#563d7c" />
      </Form.Group>
    </Stack>
  );
}
