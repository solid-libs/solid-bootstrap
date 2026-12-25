import {Button, OverlayTrigger, Tooltip} from "solid-bootstrap";

export default function Disabled() {
  return (
    <OverlayTrigger overlay={<Tooltip>You need permission for this</Tooltip>}>
      <span class="d-inline-block" tabindex="0">
        <Button disabled style={{"pointer-events": "none"}}>
          Disabled
        </Button>
      </span>
    </OverlayTrigger>
  );
}
