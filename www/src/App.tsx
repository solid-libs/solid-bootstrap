import "flatpickr/dist/flatpickr.css";
import flatpickr from "flatpickr";
import {createSignal, For, onSettled} from "solid-js";
import type {JSX} from "@solidjs/web";
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  ButtonGroup,
  Card,
  Col,
  FloatingLabel,
  Form,
  InputGroup,
  ListGroup,
  Modal,
  Nav,
  OverlayTrigger,
  Pagination,
  Placeholder,
  Popover,
  ProgressBar,
  Row,
  Spinner,
  Stack,
  Tab,
  Table,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from "solid-bootstrap";

// A place to try components by hand. The documentation site replaces it in phase 4.

export function App() {
  return (
    <main class="container py-4">
      <h1 class="mb-4">solid-bootstrap playground</h1>
      <Example title="Button">
        <Buttons />
      </Example>
      <Example title="Forms">
        <Forms />
      </Example>
      <Example title="Content">
        <Content />
      </Example>
      <Example title="Modal">
        <Modals />
      </Example>
      <Example title="Tabs">
        <Tabs defaultActiveKey="home">
          <Tab eventKey="home" title="Home" class="p-3">
            Home pane
          </Tab>
          <Tab eventKey="profile" title={<em>Profile</em>} class="p-3">
            Profile pane
          </Tab>
          <Tab eventKey="contact" title="Contact" disabled>
            Contact pane
          </Tab>
        </Tabs>
      </Example>
      <Example title="OverlayTrigger">
        <Overlays />
      </Example>
    </main>
  );
}

function Example(props: {title: string; children: JSX.Element}) {
  return (
    <section class="mb-5">
      <h2 class="h4">{props.title}</h2>
      {props.children}
    </section>
  );
}

function Buttons() {
  const [count, setCount] = createSignal(0);
  return (
    <div class="d-flex flex-wrap gap-2">
      <Button onClick={() => setCount((value) => value + 1)}>Clicked {count()} times</Button>
      <Button variant="outline-secondary" size="sm">
        Small
      </Button>
      <Button variant="success" active>
        Active
      </Button>
      <Button disabled>Disabled</Button>
      <Button href="#link" variant="link">
        Link
      </Button>
    </div>
  );
}

function Forms() {
  const [name, setName] = createSignal("");
  const [validated, setValidated] = createSignal(false);
  const [size, setSize] = createSignal("m");
  return (
    <Form
      novalidate
      validated={validated()}
      onSubmit={(event) => {
        event.preventDefault();
        setValidated(true);
      }}
    >
      <Row class="g-3">
        <Form.Group as={Col} md={6} controlId="name">
          <Form.Label>Name</Form.Label>
          <Form.Control
            required
            value={name()}
            onInput={(event) => setName(event.currentTarget.value)}
          />
          <Form.Control.Feedback type="invalid">Enter a name.</Form.Control.Feedback>
          <Form.Text muted>Submit it empty to see validation. Hello {name() || "you"}.</Form.Text>
        </Form.Group>
        <Col md={6}>
          <Form.Label for="site">Site</Form.Label>
          <InputGroup>
            <InputGroup.Text>https://</InputGroup.Text>
            <Form.Control id="site" />
            <Button variant="outline-secondary">Go</Button>
          </InputGroup>
        </Col>
        <Col md={6}>
          <FloatingLabel label="Floating label">
            <Form.Control type="email" placeholder="Email" />
          </FloatingLabel>
        </Col>
        <Col md={6}>
          <FloatingLabel label="Floating select">
            <Form.Select>
              <option>One</option>
              <option>Two</option>
            </Form.Select>
          </FloatingLabel>
        </Col>
        <Col md={6}>
          <Form.Check label="Checkbox" />
          <Form.Check type="radio" name="radio" label="Radio one" />
          <Form.Check type="radio" name="radio" label="Radio two" />
          <Form.Switch label="Switch" />
          <Form.Range aria-label="Range" />
        </Col>
        <Col md={6}>
          <ToggleButtonGroup value={size()} onChange={setSize}>
            <ToggleButton variant="outline-primary" value="s">
              Small
            </ToggleButton>
            <ToggleButton variant="outline-primary" value="m">
              Medium
            </ToggleButton>
            <ToggleButton variant="outline-primary" value="l">
              Large
            </ToggleButton>
          </ToggleButtonGroup>{" "}
          Size: {size()}
        </Col>
      </Row>
      <Button type="submit" class="mt-3">
        Submit
      </Button>
    </Form>
  );
}

function Content() {
  const [page, setPage] = createSignal(2);
  return (
    <Stack gap={3}>
      <Alert variant="success" dismissible class="mb-0">
        <Alert.Heading>Heading</Alert.Heading>
        An alert with <Alert.Link href="#link">a link</Alert.Link>.
      </Alert>
      <Breadcrumb>
        <Breadcrumb.Item href="#home">Home</Breadcrumb.Item>
        <Breadcrumb.Item active>Here</Breadcrumb.Item>
      </Breadcrumb>
      <Row class="g-3">
        <Col md={4}>
          <Card>
            <Card.Header>
              <Nav variant="tabs" defaultActiveKey="a">
                <Nav.Link eventKey="a">One</Nav.Link>
                <Nav.Link eventKey="b">Two</Nav.Link>
              </Nav>
            </Card.Header>
            <Card.Body>
              <Card.Title>
                Card <Badge bg="info">new</Badge>
              </Card.Title>
              <Card.Text>With tabs in its header.</Card.Text>
              <Card.Link href="#link">Link</Card.Link>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <ListGroup defaultActiveKey="1" numbered>
            <ListGroup.Item action eventKey="1">
              Choose
            </ListGroup.Item>
            <ListGroup.Item action eventKey="2">
              one
            </ListGroup.Item>
            <ListGroup.Item action eventKey="3" disabled>
              Disabled
            </ListGroup.Item>
          </ListGroup>
        </Col>
        <Col md={4}>
          <ProgressBar now={60} label="60%" animated class="mb-3" />
          <ProgressBar class="mb-3">
            <ProgressBar now={35} variant="success" />
            <ProgressBar now={20} variant="warning" />
          </ProgressBar>
          <Spinner size="sm" /> <Spinner animation="grow" size="sm" variant="danger" />
          <Placeholder as="p" animation="glow">
            <Placeholder xs={7} /> <Placeholder xs={4} />
          </Placeholder>
          <ButtonGroup size="sm">
            <Button variant="secondary">Left</Button>
            <Button variant="secondary">Right</Button>
          </ButtonGroup>
        </Col>
      </Row>
      <Pagination>
        <Pagination.Prev disabled={page() === 1} onClick={() => setPage((value) => value - 1)} />
        <For each={[1, 2, 3]}>
          {(number) => (
            <Pagination.Item active={number === page()} onClick={() => setPage(number)}>
              {number}
            </Pagination.Item>
          )}
        </For>
        <Pagination.Next disabled={page() === 3} onClick={() => setPage((value) => value + 1)} />
      </Pagination>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>Table</td>
          </tr>
          <tr>
            <td>2</td>
            <td>Striped</td>
          </tr>
        </tbody>
      </Table>
    </Stack>
  );
}

function DateField() {
  let input!: HTMLInputElement;
  onSettled(() => {
    const picker = flatpickr(input) as flatpickr.Instance;
    return () => picker.destroy();
  });
  return <input id="date" class="form-control" ref={(node) => (input = node)} />;
}

function Modals() {
  const [show, setShow] = createSignal(false);
  const [nested, setNested] = createSignal(false);
  const hide = () => setShow(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Open modal</Button>
      <Modal show={show()} onHide={hide} aria-labelledby="modal-title">
        <Modal.Header closeButton>
          <Modal.Title id="modal-title">Pick a date</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <label class="form-label" for="date">
            Date picker attached to the page body
          </label>
          <DateField />
          <OverlayTrigger overlay={<Tooltip>A tooltip in a modal</Tooltip>}>
            <Button class="mt-3" variant="secondary">
              Hover me
            </Button>
          </OverlayTrigger>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setNested(true)}>
            Open another
          </Button>
          <Button onClick={hide}>Save</Button>
        </Modal.Footer>
      </Modal>
      <Modal show={nested()} onHide={() => setNested(false)} size="sm" centered backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Static backdrop</Modal.Title>
        </Modal.Header>
        <Modal.Body>Clicking outside does not close this one.</Modal.Body>
      </Modal>
    </>
  );
}

function Overlays() {
  return (
    <div class="d-flex flex-wrap gap-2">
      <For each={["top", "right", "bottom", "left"] as const}>
        {(placement) => (
          <OverlayTrigger placement={placement} overlay={<Tooltip>Tooltip on {placement}</Tooltip>}>
            <Button variant="secondary">{placement}</Button>
          </OverlayTrigger>
        )}
      </For>
      <OverlayTrigger
        trigger="click"
        placement="right"
        rootClose
        overlay={
          <Popover>
            <Popover.Header>Popover</Popover.Header>
            <Popover.Body>Click outside or press Escape to close.</Popover.Body>
          </Popover>
        }
      >
        <Button variant="success">Popover</Button>
      </OverlayTrigger>
    </div>
  );
}
