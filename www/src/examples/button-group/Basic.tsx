import {Button, ButtonGroup} from "solid-bootstrap";

export default function Basic() {
  return (
    <ButtonGroup aria-label="Position">
      <Button variant="secondary">Left</Button>
      <Button variant="secondary">Middle</Button>
      <Button variant="secondary">Right</Button>
    </ButtonGroup>
  );
}
