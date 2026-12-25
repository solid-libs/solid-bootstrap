import {Tab, Tabs} from "solid-bootstrap";

export default function Basic() {
  return (
    <Tabs defaultActiveKey="home" class="mb-3">
      <Tab eventKey="home" title="Home">
        The home pane.
      </Tab>
      <Tab eventKey="profile" title="Profile">
        The profile pane.
      </Tab>
      <Tab eventKey="contact" title="Contact" disabled>
        You cannot see this.
      </Tab>
    </Tabs>
  );
}
