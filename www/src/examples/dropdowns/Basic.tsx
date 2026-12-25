import {createSignal} from "solid-js";
import {Dropdown, Stack} from "solid-bootstrap";

export default function Basic() {
  const [chosen, setChosen] = createSignal("nothing yet");
  return (
    <Stack direction="horizontal" gap={3}>
      <Dropdown onSelect={setChosen}>
        <Dropdown.Toggle>Choose</Dropdown.Toggle>
        <Dropdown.Menu>
          <Dropdown.Header>Fruit</Dropdown.Header>
          <Dropdown.Item eventKey="an apple">Apple</Dropdown.Item>
          <Dropdown.Item eventKey="a pear">Pear</Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item disabled>Sold out</Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
      You chose {chosen()}.
    </Stack>
  );
}
