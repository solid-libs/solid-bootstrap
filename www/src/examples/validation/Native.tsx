import {createSignal} from "solid-js";
import {Button, Form} from "solid-bootstrap";

export default function Native() {
  const [validated, setValidated] = createSignal(false);
  const submit = (event: SubmitEvent & {currentTarget: HTMLFormElement}) => {
    event.preventDefault();
    if (event.currentTarget.checkValidity()) alert("Sent");
    setValidated(true);
  };
  return (
    <Form novalidate validated={validated()} onSubmit={submit}>
      <Form.Group class="mb-3" controlId="vn-city">
        <Form.Label>City</Form.Label>
        <Form.Control required />
        <Form.Control.Feedback>Looks good.</Form.Control.Feedback>
        <Form.Control.Feedback type="invalid">Enter a city.</Form.Control.Feedback>
      </Form.Group>
      <Button type="submit">Send</Button>
    </Form>
  );
}
