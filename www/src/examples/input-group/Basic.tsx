import {Form, InputGroup, Stack} from "solid-bootstrap";

export default function Basic() {
  return (
    <Stack gap={3}>
      <InputGroup>
        <InputGroup.Text>@</InputGroup.Text>
        <Form.Control placeholder="Username" aria-label="Username" />
      </InputGroup>
      <InputGroup>
        <Form.Control aria-label="Amount" />
        <InputGroup.Text>.00 kr</InputGroup.Text>
      </InputGroup>
      <InputGroup size="sm">
        <InputGroup.Checkbox aria-label="Use this text" />
        <Form.Control aria-label="Text" />
      </InputGroup>
    </Stack>
  );
}
