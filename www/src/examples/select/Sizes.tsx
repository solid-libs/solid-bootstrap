import {Form, Stack} from "solid-bootstrap";

export default function Sizes() {
  return (
    <Stack gap={2}>
      <Form.Select size="lg" aria-label="Large select">
        <option>Large</option>
      </Form.Select>
      <Form.Select size="sm" aria-label="Small select">
        <option>Small</option>
      </Form.Select>
    </Stack>
  );
}
