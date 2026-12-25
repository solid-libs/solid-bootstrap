import {For} from "solid-js";
import {Button, OverlayTrigger, Stack, Tooltip} from "solid-bootstrap";

export default function WithTooltip() {
  return (
    <Stack direction="horizontal" gap={2}>
      <For each={["top", "right", "bottom", "left"] as const}>
        {(placement) => (
          <OverlayTrigger placement={placement} overlay={<Tooltip>On the {placement}</Tooltip>}>
            <Button variant="secondary">{placement}</Button>
          </OverlayTrigger>
        )}
      </For>
    </Stack>
  );
}
