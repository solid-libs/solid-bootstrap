import {createSignal} from "solid-js";
import {
  Accordion,
  Alert,
  Breadcrumb,
  Button,
  Card,
  Carousel,
  Col,
  Collapse,
  Dropdown,
  DropdownButton,
  Form,
  FloatingLabel,
  InputGroup,
  ListGroup,
  Nav,
  Navbar,
  NavDropdown,
  Offcanvas,
  Pagination,
  Placeholder,
  ProgressBar,
  Ratio,
  Row,
  Stack,
  SplitButton,
  Table,
  Toast,
  ToastContainer,
  ToggleButton,
  ToggleButtonGroup,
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
      <Alert id="alert" dismissible>
        <Alert.Link href="/z">
          <b>alert</b>
        </Alert.Link>
      </Alert>
      <Breadcrumb listProps={{class: "list"}}>
        <Breadcrumb.Item href="/x" linkProps={{rel: "help"}}>
          <i>x</i>
        </Breadcrumb.Item>
        <Breadcrumb.Item active>y</Breadcrumb.Item>
      </Breadcrumb>
      <Row>
        <Col {...{sm: 6, lg: {span: 4, offset: 1}}}>col</Col>
      </Row>
      <Stack gap={{md: 2}}>
        <Placeholder xs={6} />
        <Ratio aspectRatio={50}>
          <div />
        </Ratio>
      </Stack>
      <Card body>card</Card>
      <Card>
        <Card.Header>
          <Nav variant="tabs">
            <Nav.Link href="/y">y</Nav.Link>
          </Nav>
        </Card.Header>
      </Card>
      <ListGroup defaultActiveKey="1">
        <ListGroup.Item action eventKey="1">
          one
        </ListGroup.Item>
        <ListGroup.Item action eventKey="2" id="item-2">
          two
        </ListGroup.Item>
      </ListGroup>
      <Pagination>
        <Pagination.Prev />
        <Pagination.Item active>{1}</Pagination.Item>
        <Pagination.Item>
          <i>2</i>
        </Pagination.Item>
        <Pagination.Next disabled />
      </Pagination>
      <ProgressBar now={40} label="40%" />
      <ProgressBar>
        <ProgressBar now={10} />
        <ProgressBar now={20} style={{"min-width": "10px"}} />
      </ProgressBar>
      <Table responsive>
        <tbody>
          <tr>
            <td>cell</td>
          </tr>
        </tbody>
      </Table>
      <ToggleButtonGroup defaultValue="a">
        <ToggleButton value="a">Radio a</ToggleButton>
        <ToggleButton value="b">Radio b</ToggleButton>
      </ToggleButtonGroup>
      <Form onSubmit={(event) => event.preventDefault()}>
        <Form.Group controlId="email">
          <Form.Label>Email</Form.Label>
          <Form.Control type="email" defaultValue="a@example.com" isInvalid={show()} />
          <Form.Control.Feedback type="invalid">bad</Form.Control.Feedback>
        </Form.Group>
        <Form.Label column sm={2}>
          Column
        </Form.Label>
        <FloatingLabel label="Floating">
          <Form.Select value="2" id={undefined}>
            <option value="1">1</option>
            <option value="2">2</option>
          </Form.Select>
        </FloatingLabel>
        <Form.Check label="Check me" feedback="ok" />
        <Form.Check type="radio">
          <Form.Check.Input type="radio" />
          <Form.Check.Label>Custom</Form.Check.Label>
        </Form.Check>
        <Form.Switch label={<b>Switch</b>} />
        <InputGroup>
          <InputGroup.Checkbox aria-label="addon" />
          <Form.Control aria-label="grouped" as="textarea" />
        </InputGroup>
      </Form>
      <Navbar expand="lg" collapseOnSelect>
        <Navbar.Brand href="/">brand</Navbar.Brand>
        <Navbar.Toggle id="toggler" />
        <Navbar.Collapse id="nav-collapse">
          <Nav>
            <Nav.Link href="#x" id="nav-x">
              x
            </Nav.Link>
            <NavDropdown title={<b>More</b>} id="more">
              <NavDropdown.Item href="#y">
                <i>y</i>
              </NavDropdown.Item>
              <NavDropdown.Divider />
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Navbar>
      <Navbar expand={false}>
        <Navbar.Toggle id="canvas-toggler">
          <i>menu</i>
        </Navbar.Toggle>
        <Navbar.Offcanvas id="nav-canvas">
          <Offcanvas.Header closeButton />
          <Offcanvas.Body>static</Offcanvas.Body>
        </Navbar.Offcanvas>
      </Navbar>
      <Offcanvas id="canvas" show={show()} backdrop={false} autoFocus={false} scroll>
        canvas
      </Offcanvas>
      <Dropdown>
        <Dropdown.Toggle class="dd-toggle">Dropdown</Dropdown.Toggle>
        <Dropdown.Menu class="dd-menu">
          <Dropdown.Item href="#a">
            <b>a</b>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
      <DropdownButton title="Open from the start" defaultShow autoClose="inside" class="d-inline">
        <Dropdown.Header>Header</Dropdown.Header>
        <Dropdown.Item as="button">b</Dropdown.Item>
      </DropdownButton>
      <SplitButton title="Split" renderMenuOnMount>
        <Dropdown.Item>c</Dropdown.Item>
      </SplitButton>
      <InputGroup>
        <DropdownButton title="Grouped">
          <Dropdown.Item>d</Dropdown.Item>
        </DropdownButton>
      </InputGroup>
      <Accordion defaultActiveKey="0">
        <Accordion.Item eventKey="0" id="item-a">
          <Accordion.Header>
            <b>first</b>
          </Accordion.Header>
          <Accordion.Body>first body</Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="1" id="item-b">
          <Accordion.Header>second</Accordion.Header>
          <Accordion.Body>second body</Accordion.Body>
        </Accordion.Item>
      </Accordion>
      <Collapse in={!show()}>{(collapse) => <p id="collapse" class={collapse.class} />}</Collapse>
      <ToastContainer position="bottom-end" containerPosition="static">
        <Toast id="toast" show={!show()}>
          <Toast.Header>
            <b>toast</b>
          </Toast.Header>
          <Toast.Body>toast body</Toast.Body>
        </Toast>
        <Toast show={show()} id="late-toast">
          late
        </Toast>
      </ToastContainer>
      <Carousel interval={null} id="carousel" wrap={false}>
        <Carousel.Item>
          <b>slide one</b>
        </Carousel.Item>
        <Carousel.Item>
          slide two
          <Carousel.Caption>caption</Carousel.Caption>
        </Carousel.Item>
      </Carousel>
      <footer id="end">end</footer>
    </main>
  );
}
