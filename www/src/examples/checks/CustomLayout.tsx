import {Form} from "solid-bootstrap";

export default function CustomLayout() {
  return (
    <Form.Check id="custom-check" class="border rounded p-3 ps-5">
      <Form.Check.Input />
      <Form.Check.Label>
        Any <strong>content</strong> here
      </Form.Check.Label>
    </Form.Check>
  );
}
