import {Badge, Button} from "solid-bootstrap";

export default function InButton() {
  return (
    <Button>
      Messages <Badge bg="secondary">4</Badge> <span class="visually-hidden">unread</span>
    </Button>
  );
}
