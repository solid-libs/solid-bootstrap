import {createSignal, onSettled} from "solid-js";
import {Button, Form, Modal} from "solid-bootstrap";
import flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.css";

export default function DatePicker() {
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Choose a date</Button>
      <Modal show={show()} onHide={() => setShow(false)} aria-labelledby="date-title">
        <Modal.Header closeButton>
          <Modal.Title id="date-title">Choose a date</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group controlId="picker" class="mb-3">
            <Form.Label>With flatpickr</Form.Label>
            <DateField />
          </Form.Group>
          <Form.Group controlId="native">
            <Form.Label>With the browser's own picker</Form.Label>
            <Form.Control type="date" />
          </Form.Group>
        </Modal.Body>
      </Modal>
    </>
  );
}

// flatpickr adds its calendar to <body>, outside the modal.
function DateField() {
  let input!: HTMLInputElement;
  onSettled(() => {
    const picker = flatpickr(input) as flatpickr.Instance;
    return () => picker.destroy();
  });
  return <Form.Control ref={(node: HTMLInputElement) => (input = node)} />;
}
