import {Dropdown, Form} from "solid-bootstrap";

export default function WithForm() {
  return (
    <Dropdown autoClose="outside">
      <Dropdown.Toggle>Filter</Dropdown.Toggle>
      <Dropdown.Menu class="p-3">
        <Form.Check label="In stock" />
        <Form.Check label="On sale" />
      </Dropdown.Menu>
    </Dropdown>
  );
}
