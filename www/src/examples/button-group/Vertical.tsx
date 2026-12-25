import {Button, ButtonGroup, Dropdown, DropdownButton} from "solid-bootstrap";

export default function Vertical() {
  return (
    <ButtonGroup vertical aria-label="Actions">
      <Button>Copy</Button>
      <Button>Paste</Button>
      <DropdownButton as={ButtonGroup} title="More">
        <Dropdown.Item>Duplicate</Dropdown.Item>
        <Dropdown.Item>Delete</Dropdown.Item>
      </DropdownButton>
    </ButtonGroup>
  );
}
