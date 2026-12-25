import {Button, ButtonGroup, ButtonToolbar} from "solid-bootstrap";

export default function Toolbar() {
  return (
    <ButtonToolbar aria-label="Pages">
      <ButtonGroup class="me-2" aria-label="First pages">
        <Button>1</Button>
        <Button>2</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Last page">
        <Button variant="secondary">9</Button>
      </ButtonGroup>
    </ButtonToolbar>
  );
}
