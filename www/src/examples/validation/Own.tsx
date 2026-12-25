import {createSignal} from "solid-js";
import {Form} from "solid-bootstrap";

export default function Own() {
  const [name, setName] = createSignal("me");
  const valid = () => name().length >= 3;
  return (
    <Form.Group controlId="vo-name">
      <Form.Label>User name</Form.Label>
      <Form.Control
        value={name()}
        onInput={(event) => setName(event.currentTarget.value)}
        isValid={valid()}
        isInvalid={!valid()}
        aria-describedby="vo-problem"
      />
      <Form.Control.Feedback type="invalid" id="vo-problem">
        Use at least three letters.
      </Form.Control.Feedback>
    </Form.Group>
  );
}
