import {createSignal} from "solid-js";
import {Button, Form} from "solid-bootstrap";

export default function Basic() {
  const [email, setEmail] = createSignal("");
  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault();
        alert(`Signed up ${email()}`);
      }}
    >
      <Form.Group class="mb-3" controlId="signup-email">
        <Form.Label>Email</Form.Label>
        <Form.Control
          type="email"
          value={email()}
          onInput={(event) => setEmail(event.currentTarget.value)}
        />
        <Form.Text muted>We only use it to sign you in.</Form.Text>
      </Form.Group>
      <Form.Group class="mb-3" controlId="signup-terms">
        <Form.Check label="I accept the terms" />
      </Form.Group>
      <Button type="submit">Sign up</Button>
    </Form>
  );
}
