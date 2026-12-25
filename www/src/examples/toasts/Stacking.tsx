import {Toast, ToastContainer} from "solid-bootstrap";

export default function Stacking() {
  return (
    <ToastContainer containerPosition="static">
      <Toast>
        <Toast.Header closeButton={false}>First</Toast.Header>
        <Toast.Body>Toasts in a container</Toast.Body>
      </Toast>
      <Toast>
        <Toast.Header closeButton={false}>Second</Toast.Header>
        <Toast.Body>are stacked with a gap.</Toast.Body>
      </Toast>
    </ToastContainer>
  );
}
