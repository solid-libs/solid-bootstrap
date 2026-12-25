import {FloatingLabel, Form, Stack} from "solid-bootstrap";

export default function Basic() {
  return (
    <Stack gap={3}>
      <FloatingLabel label="Email">
        <Form.Control type="email" placeholder="Email" />
      </FloatingLabel>
      <FloatingLabel label="Comments">
        <Form.Control as="textarea" placeholder="Comments" style={{height: "6rem"}} />
      </FloatingLabel>
      <FloatingLabel label="Size">
        <Form.Select>
          <option>Small</option>
          <option>Large</option>
        </Form.Select>
      </FloatingLabel>
    </Stack>
  );
}
