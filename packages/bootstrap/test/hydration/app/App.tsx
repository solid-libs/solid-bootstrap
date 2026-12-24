import {createSignal} from "solid-js";
import {
  Button,
  Fade,
  Modal,
  OverlayTrigger,
  Popover,
  Tab,
  Tabs,
  Tooltip,
} from "../../../src/index.js";

export function App() {
  const [show, setShow] = createSignal(false);
  const spread = () => ({id: "spread", variant: show() ? "dark" : "light"});
  return (
    <main>
      <Button id="open" onClick={() => setShow(true)}>
        Open
      </Button>
      <Button id="link" href="/x" variant="link">
        Link
      </Button>
      <Modal show={show()} onHide={() => setShow(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Title</Modal.Title>
        </Modal.Header>
        <Modal.Body>body</Modal.Body>
      </Modal>
      <Modal
        id="initially-open"
        class="initial"
        show
        backdrop={false}
        enforceFocus={false}
        autoFocus={false}
        style={{"pointer-events": "none"}}
      >
        open from the start
      </Modal>
      <Tabs>
        <Tab eventKey="a" title={<b>A</b>}>
          pane a <Button id="in-pane">x</Button>
        </Tab>
        <Tab eventKey="b" title="B">
          pane b
        </Tab>
      </Tabs>
      <Tabs id="lazy" mountOnEnter>
        <Tab eventKey="a" title="A">
          lazy a
        </Tab>
        <Tab eventKey="b" title="B">
          lazy b
        </Tab>
      </Tabs>
      <OverlayTrigger placement="bottom" overlay={<Tooltip id="tip">tip</Tooltip>}>
        <Button id="hover">Hover</Button>
      </OverlayTrigger>
      <OverlayTrigger trigger="click" placement="bottom" overlay={<Popover id="pop">pop</Popover>}>
        {(props) => (
          <Button id="click" ref={props.ref}>
            Click
          </Button>
        )}
      </OverlayTrigger>
      <Button {...spread()}>Spread</Button>
      <Fade in>{(fade) => <p id="fade" class={fade.class} />}</Fade>
      <footer id="end">end</footer>
    </main>
  );
}
