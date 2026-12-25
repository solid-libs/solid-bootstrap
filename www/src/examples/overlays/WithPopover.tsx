import {Button, OverlayTrigger, Popover} from "solid-bootstrap";

export default function WithPopover() {
  return (
    <OverlayTrigger
      trigger="click"
      placement="right"
      rootClose
      overlay={
        <Popover>
          <Popover.Header>A popover</Popover.Header>
          <Popover.Body>Click elsewhere or press Escape to close it.</Popover.Body>
        </Popover>
      }
    >
      <Button>Open the popover</Button>
    </OverlayTrigger>
  );
}
