import {Form, Stack} from "solid-bootstrap";

export default function Sizes() {
  return (
    <Stack gap={2}>
      <Form.Control size="lg" placeholder="Large" aria-label="Large" />
      <Form.Control placeholder="Normal" aria-label="Normal" />
      <Form.Control size="sm" placeholder="Small" aria-label="Small" />
    </Stack>
  );
}
