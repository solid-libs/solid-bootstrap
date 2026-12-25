import {For} from "solid-js";
import {Dropdown, DropdownButton, Stack} from "solid-bootstrap";

export default function Directions() {
  return (
    <Stack direction="horizontal" gap={2} class="flex-wrap">
      <For each={["down", "up", "end", "start"] as const}>
        {(drop) => (
          <DropdownButton drop={drop} title={`Drop ${drop}`}>
            <Dropdown.Item>One</Dropdown.Item>
            <Dropdown.Item>Two</Dropdown.Item>
          </DropdownButton>
        )}
      </For>
    </Stack>
  );
}
