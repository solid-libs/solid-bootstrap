import {For} from "solid-js";
import {Button, Stack} from "solid-bootstrap";

export default function Variants() {
  return (
    <Stack direction="horizontal" gap={2} class="flex-wrap">
      <For
        each={[
          "primary",
          "secondary",
          "success",
          "warning",
          "danger",
          "info",
          "light",
          "dark",
          "link",
        ]}
      >
        {(variant) => <Button variant={variant}>{variant}</Button>}
      </For>
    </Stack>
  );
}
