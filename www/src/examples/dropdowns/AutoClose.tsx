import {For} from "solid-js";
import {Dropdown, Stack} from "solid-bootstrap";

export default function AutoClose() {
  return (
    <Stack direction="horizontal" gap={2} class="flex-wrap">
      <For each={[true, "inside", "outside", false] as const}>
        {(autoClose) => (
          <Dropdown autoClose={autoClose}>
            <Dropdown.Toggle>{String(autoClose)}</Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item>One</Dropdown.Item>
              <Dropdown.Item>Two</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        )}
      </For>
    </Stack>
  );
}
