import {Alert} from "solid-bootstrap";

export default function Content() {
  return (
    <Alert variant="success" class="mb-0">
      <Alert.Heading>Your order is on its way</Alert.Heading>
      <p>It should arrive on Friday.</p>
      <hr />
      <Alert.Link href="#track">Follow the parcel</Alert.Link>
    </Alert>
  );
}
