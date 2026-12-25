import {Button, Stack} from "solid-bootstrap";

export default function Sizes() {
  return (
    <Stack direction="horizontal" gap={2}>
      <Button size="lg">Large</Button>
      <Button>Normal</Button>
      <Button size="sm">Small</Button>
    </Stack>
  );
}
