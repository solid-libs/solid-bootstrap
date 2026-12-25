import {Form, InputGroup} from "solid-bootstrap";

export default function InGroup() {
  return (
    <InputGroup hasValidation>
      <InputGroup.Text>@</InputGroup.Text>
      <Form.Control isInvalid aria-label="A user name" />
      <Form.Control.Feedback type="invalid">Choose a user name.</Form.Control.Feedback>
    </InputGroup>
  );
}
