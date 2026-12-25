import {Form} from "solid-bootstrap";

export default function Inline() {
  return (
    <>
      <div>
        <Form.Check inline label="One" />
        <Form.Check inline label="Two" />
      </div>
      <Form.Check reverse label="On the other side" />
    </>
  );
}
