import {createSignal} from "solid-js";
import {Form} from "solid-bootstrap";

export default function Basic() {
  const [size, setSize] = createSignal("m");
  return (
    <Form.Group controlId="select-size">
      <Form.Label>Size</Form.Label>
      <Form.Select value={size()} onChange={(event) => setSize(event.currentTarget.value)}>
        <option value="s">Small</option>
        <option value="m">Medium</option>
        <option value="l">Large</option>
      </Form.Select>
      <Form.Text>You chose {size()}.</Form.Text>
    </Form.Group>
  );
}
