import {createSignal, Show} from "solid-js";
import {Button, Spinner} from "solid-bootstrap";

export default function Loading() {
  const [saving, setSaving] = createSignal(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  };
  return (
    <Button disabled={saving()} onClick={save}>
      <Show when={saving()} fallback="Save">
        <Spinner size="sm" aria-hidden="true" /> Saving…
      </Show>
    </Button>
  );
}
