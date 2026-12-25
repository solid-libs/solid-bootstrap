import {For} from "solid-js";
import {Button, Stack} from "solid-bootstrap";

export default function Outline() {
  return (
    <Stack direction="horizontal" gap={2} class="flex-wrap">
      <For each={["primary", "secondary", "success", "danger"]}>
        {(variant) => <Button variant={`outline-${variant}`}>{variant}</Button>}
      </For>
    </Stack>
  );
}
