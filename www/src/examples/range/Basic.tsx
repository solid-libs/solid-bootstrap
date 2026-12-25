import {createSignal} from "solid-js";
import {Form} from "solid-bootstrap";

export default function Basic() {
  const [volume, setVolume] = createSignal(50);
  return (
    <>
      <Form.Label for="volume">Volume: {volume()}</Form.Label>
      <Form.Range
        id="volume"
        value={volume()}
        onInput={(event) => setVolume(event.currentTarget.valueAsNumber)}
      />
    </>
  );
}
