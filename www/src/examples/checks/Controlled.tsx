import {createSignal} from "solid-js";
import {Form} from "solid-bootstrap";

export default function Controlled() {
  const [checked, setChecked] = createSignal(true);
  return (
    <>
      <Form.Switch
        label={checked() ? "On" : "Off"}
        checked={checked()}
        onChange={(event) => setChecked(event.currentTarget.checked)}
      />
    </>
  );
}
