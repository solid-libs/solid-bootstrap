import {Button, OverlayTrigger, Tooltip} from "solid-bootstrap";

export default function Delay() {
  return (
    <OverlayTrigger delay={{show: 500, hide: 200}} overlay={<Tooltip>There at last</Tooltip>}>
      <Button variant="secondary">Wait for it</Button>
    </OverlayTrigger>
  );
}
