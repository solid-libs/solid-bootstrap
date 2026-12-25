import {For} from "solid-js";
import {Nav, Stack} from "solid-bootstrap";

export default function Variants() {
  return (
    <Stack gap={3}>
      <For each={["tabs", "pills", "underline"]}>
        {(variant) => (
          <Nav variant={variant} defaultActiveKey="1">
            <Nav.Link eventKey="1">Active</Nav.Link>
            <Nav.Link eventKey="2">Another</Nav.Link>
            <Nav.Link eventKey="3" disabled>
              Disabled
            </Nav.Link>
          </Nav>
        )}
      </For>
    </Stack>
  );
}
