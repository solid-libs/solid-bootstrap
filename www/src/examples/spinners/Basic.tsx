import {Spinner, Stack} from "solid-bootstrap";

export default function Basic() {
  return (
    <Stack direction="horizontal" gap={3}>
      <Spinner role="status">
        <span class="visually-hidden">Loading…</span>
      </Spinner>
      <Spinner animation="grow" aria-hidden="true" />
      <Spinner size="sm" variant="danger" aria-hidden="true" />
      <Spinner animation="grow" size="sm" variant="success" aria-hidden="true" />
    </Stack>
  );
}
