import {ProgressBar, Stack} from "solid-bootstrap";

export default function Basic() {
  return (
    <Stack gap={3}>
      <ProgressBar now={60} label="60%" aria-label="Upload" />
      <ProgressBar now={40} variant="success" aria-label="Green" />
      <ProgressBar now={80} variant="info" striped aria-label="Striped" />
      <ProgressBar now={50} animated aria-label="Animated" />
    </Stack>
  );
}
