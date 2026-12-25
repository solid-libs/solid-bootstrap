import {Button, Stack} from "solid-bootstrap";

export default function States() {
  return (
    <Stack direction="horizontal" gap={2}>
      <Button active>Active</Button>
      <Button disabled>Disabled</Button>
      <Button href="#link">A link</Button>
      <Button href="#link" disabled>
        A disabled link
      </Button>
    </Stack>
  );
}
