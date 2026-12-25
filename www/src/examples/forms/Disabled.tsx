import {Button, Form} from "solid-bootstrap";

export default function Disabled() {
  return (
    <fieldset disabled>
      <Form.Group class="mb-3" controlId="disabled-name">
        <Form.Label>Name</Form.Label>
        <Form.Control placeholder="You cannot type here" />
      </Form.Group>
      <Button>Send</Button>
    </fieldset>
  );
}
