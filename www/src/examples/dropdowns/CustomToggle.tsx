import type {ComponentProps} from "@solidjs/web";
import {Dropdown} from "solid-bootstrap";

export default function CustomToggle() {
  return (
    <Dropdown>
      <Dropdown.Toggle as={Avatar}>Sam</Dropdown.Toggle>
      <Dropdown.Menu>
        <Dropdown.Item>Profile</Dropdown.Item>
        <Dropdown.Item>Sign out</Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}

// Pass every prop on: they include the ref, the click handler and the ARIA attributes.
function Avatar(props: ComponentProps<"button">) {
  return <button type="button" {...props} class="btn btn-outline-primary rounded-pill" />;
}
