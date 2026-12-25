import {Badge, Stack} from "solid-bootstrap";

export default function Basic() {
  return (
    <Stack direction="horizontal" gap={2}>
      <Badge>New</Badge>
      <Badge bg="secondary">Old</Badge>
      <Badge bg="danger" pill>
        99+
      </Badge>
      <Badge bg="light" class="border">
        With a border
      </Badge>
    </Stack>
  );
}
