import {createSignal} from "solid-js";
import {Button, Tab, Tabs} from "solid-bootstrap";

export default function Controlled() {
  const [key, setKey] = createSignal("one");
  return (
    <>
      <Tabs activeKey={key()} onSelect={setKey} variant="pills" transition={false} class="mb-3">
        <Tab eventKey="one" title="One">
          The first pane.
        </Tab>
        <Tab eventKey="two" title="Two">
          The second pane.
        </Tab>
      </Tabs>
      <Button size="sm" onClick={() => setKey("two")}>
        Go to two
      </Button>
    </>
  );
}
