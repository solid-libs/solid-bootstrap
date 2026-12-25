import {Stack} from "solid-bootstrap";

export default function Vertical() {
  return (
    <Stack gap={3}>
      <div class="border p-2">First</div>
      <div class="border p-2">Second</div>
    </Stack>
  );
}
