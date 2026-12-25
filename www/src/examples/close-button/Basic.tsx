import {CloseButton, Stack} from "solid-bootstrap";

export default function Basic() {
  return (
    <Stack direction="horizontal" gap={3}>
      <CloseButton />
      <CloseButton disabled />
      <CloseButton aria-label="Hide" />
    </Stack>
  );
}
