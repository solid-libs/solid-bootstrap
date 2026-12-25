import {For} from "solid-js";
import {Alert} from "solid-bootstrap";

export default function Basic() {
  return (
    <>
      <For each={["primary", "secondary", "success", "danger", "warning", "info", "light", "dark"]}>
        {(variant) => <Alert variant={variant}>This is a {variant} alert.</Alert>}
      </For>
    </>
  );
}
