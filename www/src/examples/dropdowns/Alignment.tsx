import {Dropdown, DropdownButton, Stack} from "solid-bootstrap";

export default function Alignment() {
  return (
    <Stack direction="horizontal" gap={2} class="justify-content-end">
      <DropdownButton align="end" title="Lined up at the end">
        <Dropdown.Item>One</Dropdown.Item>
        <Dropdown.Item>Two</Dropdown.Item>
      </DropdownButton>
      <DropdownButton align={{lg: "end"}} title="At the end on wide screens">
        <Dropdown.Item>One</Dropdown.Item>
        <Dropdown.Item>Two</Dropdown.Item>
      </DropdownButton>
    </Stack>
  );
}
