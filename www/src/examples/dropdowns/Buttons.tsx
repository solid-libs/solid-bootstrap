import {Dropdown, DropdownButton, SplitButton, Stack} from "solid-bootstrap";

export default function Buttons() {
  return (
    <Stack direction="horizontal" gap={2}>
      <DropdownButton title="Actions" variant="secondary">
        <Dropdown.Item>Copy</Dropdown.Item>
        <Dropdown.Item>Move</Dropdown.Item>
      </DropdownButton>
      <SplitButton title="Save" variant="success">
        <Dropdown.Item>Save as…</Dropdown.Item>
        <Dropdown.Item>Save a copy</Dropdown.Item>
      </SplitButton>
      <DropdownButton title="Small" size="sm">
        <Dropdown.Item>Copy</Dropdown.Item>
      </DropdownButton>
    </Stack>
  );
}
