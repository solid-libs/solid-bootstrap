import {Stack} from "solid-bootstrap";

export default function Horizontal() {
  return (
    <Stack direction="horizontal" gap={3}>
      <div class="border p-2">First</div>
      <div class="border p-2 ms-auto">At the end</div>
      <div class="vr" />
      <div class="border p-2">Last</div>
    </Stack>
  );
}
