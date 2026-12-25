import {ProgressBar} from "solid-bootstrap";

export default function Stacked() {
  return (
    <ProgressBar>
      <ProgressBar now={35} variant="success" aria-label="Done" />
      <ProgressBar now={20} variant="warning" aria-label="Doing" />
    </ProgressBar>
  );
}
