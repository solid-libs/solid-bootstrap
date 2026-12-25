import {Placeholder, Stack} from "solid-bootstrap";

export default function Sizes() {
  return (
    <Stack gap={2}>
      <Placeholder xs={12} size="lg" bg="primary" />
      <Placeholder xs={12} />
      <Placeholder xs={12} size="sm" />
      <Placeholder xs={12} size="xs" />
    </Stack>
  );
}
