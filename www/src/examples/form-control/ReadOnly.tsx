import {Form, Stack} from "solid-bootstrap";

export default function ReadOnly() {
  return (
    <Stack gap={2}>
      <Form.Control readonly value="You can select this" aria-label="Read only" />
      <Form.Control
        plaintext
        readonly
        value="And this looks like plain text"
        aria-label="Plain text"
      />
      <Form.Control disabled value="This is disabled" aria-label="Disabled" />
    </Stack>
  );
}
