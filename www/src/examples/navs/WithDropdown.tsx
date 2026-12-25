import {createSignal} from "solid-js";
import {Nav, NavDropdown} from "solid-bootstrap";

export default function WithDropdown() {
  const [chosen, setChosen] = createSignal("1");
  return (
    <Nav variant="pills" activeKey={chosen()} onSelect={setChosen}>
      <Nav.Link eventKey="1">First</Nav.Link>
      <NavDropdown title="More">
        <NavDropdown.Item eventKey="2">Second</NavDropdown.Item>
        <NavDropdown.Item eventKey="3">Third</NavDropdown.Item>
      </NavDropdown>
    </Nav>
  );
}
