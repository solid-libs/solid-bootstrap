import {Button, Dropdown, DropdownButton, Form, InputGroup, Stack} from "solid-bootstrap";

export default function Buttons() {
  return (
    <Stack gap={3}>
      <InputGroup>
        <Form.Control placeholder="Search" aria-label="Search for" />
        <Button variant="outline-secondary">Go</Button>
      </InputGroup>
      <InputGroup>
        <DropdownButton variant="outline-secondary" title="Where">
          <Dropdown.Item>Here</Dropdown.Item>
          <Dropdown.Item>Everywhere</Dropdown.Item>
        </DropdownButton>
        <Form.Control aria-label="Search text" />
      </InputGroup>
    </Stack>
  );
}
