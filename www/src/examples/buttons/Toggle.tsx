import {createSignal} from "solid-js";
import {Stack, ToggleButton, ToggleButtonGroup} from "solid-bootstrap";

export default function Toggle() {
  const [alignment, setAlignment] = createSignal("left");
  const [styles, setStyles] = createSignal(["bold"]);
  return (
    <Stack direction="horizontal" gap={3}>
      <ToggleButtonGroup value={alignment()} onChange={setAlignment} aria-label="Alignment">
        <ToggleButton variant="outline-primary" value="left">
          Left
        </ToggleButton>
        <ToggleButton variant="outline-primary" value="right">
          Right
        </ToggleButton>
      </ToggleButtonGroup>
      <ToggleButtonGroup type="checkbox" value={styles()} onChange={setStyles} aria-label="Styles">
        <ToggleButton variant="outline-primary" value="bold">
          Bold
        </ToggleButton>
        <ToggleButton variant="outline-primary" value="italic">
          Italic
        </ToggleButton>
      </ToggleButtonGroup>
      <span>
        {alignment()}, {styles().join(" and ") || "plain"}
      </span>
    </Stack>
  );
}
