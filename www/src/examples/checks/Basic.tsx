import {Form} from "solid-bootstrap";

export default function Basic() {
  return (
    <>
      <Form.Check label="A checkbox" />
      <Form.Check label="A disabled checkbox" disabled />
      <Form.Check type="radio" name="colour" label="Red" defaultChecked />
      <Form.Check type="radio" name="colour" label="Blue" />
      <Form.Switch label="A switch" />
    </>
  );
}
