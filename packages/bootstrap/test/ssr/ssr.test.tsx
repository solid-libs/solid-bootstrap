import {renderToString} from "@solidjs/web";
import {expect, test} from "vitest";
import {
  Accordion,
  Button,
  Carousel,
  Collapse,
  Dropdown,
  Fade,
  Modal,
  Offcanvas,
  OverlayTrigger,
  Tab,
  Tabs,
  Toast,
  Tooltip,
} from "../../src/index.js";

const html = (ui: Parameters<typeof renderToString>[0]) =>
  renderToString(ui)
    .replace(/ _hk=[^ >]+/g, "")
    .replace(/<!--.*?-->/g, "");

test("Button", () => {
  expect(
    html(() => (
      <Button href="/x" size="sm">
        x
      </Button>
    )),
  ).toMatch(
    /^<a (?=.*href="\/x")(?=.*role="button")(?=.*class="btn btn-primary btn-sm")[^>]*>x<\/a>$/,
  );
});

test("Tabs include every pane, with matching ids", () => {
  const out = html(() => (
    <Tabs>
      <Tab eventKey="a" title="A">
        pane a
      </Tab>
      <Tab eventKey="b" title="B">
        pane b
      </Tab>
    </Tabs>
  ));
  expect(out).toContain("pane a");
  expect(out).toContain("pane b");
  expect(out).toContain("tab-pane active fade show");
  for (const [, id] of out.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
    expect(out).toContain(`id="${id}"`);
  }
});

test("a modal and an overlay render on the client only", () => {
  const out = html(() => (
    <>
      <Modal show>secret</Modal>
      <OverlayTrigger show overlay={<Tooltip>secret</Tooltip>}>
        <button>trigger</button>
      </OverlayTrigger>
    </>
  ));
  expect(out).toContain("trigger");
  expect(out).not.toContain("secret");
});

test("Fade's function child gets its classes on the server", () => {
  expect(html(() => <Fade in>{(fade) => <p class={fade.class} />}</Fade>)).toContain(
    'class="fade show"',
  );
});

test("interactive components start in the right state", () => {
  const out = html(() => (
    <>
      <Accordion defaultActiveKey="b">
        <Accordion.Item eventKey="a">
          <Accordion.Header>head a</Accordion.Header>
          <Accordion.Body>body a</Accordion.Body>
        </Accordion.Item>
        <Accordion.Item eventKey="b">
          <Accordion.Header>head b</Accordion.Header>
          <Accordion.Body>body b</Accordion.Body>
        </Accordion.Item>
      </Accordion>
      <Carousel defaultActiveIndex={1}>
        <Carousel.Item>slide a</Carousel.Item>
        <Carousel.Item>slide b</Carousel.Item>
      </Carousel>
      <Collapse in>{(collapse) => <p class={collapse.class} />}</Collapse>
      <Dropdown>
        <Dropdown.Toggle>toggle</Dropdown.Toggle>
        <Dropdown.Menu>secret</Dropdown.Menu>
      </Dropdown>
      <Offcanvas show>secret</Offcanvas>
      <Offcanvas responsive="lg">in place</Offcanvas>
      <Toast show={false}>secret</Toast>
      <Toast>toast</Toast>
    </>
  ));
  expect(out).toMatch(
    /class="accordion-collapse collapse"[^>]*><div class="accordion-body">body a/,
  );
  expect(out).toMatch(
    /class="accordion-collapse collapse show"[^>]*><div class="accordion-body">body b/,
  );
  expect(out).toContain('class="carousel-item">slide a');
  expect(out).toContain('class="carousel-item active">slide b');
  expect(out).toContain('<p class="collapse show">');
  expect(out).toContain("in place");
  expect(out).toMatch(/class="toast fade show"[^>]*>toast/);
  expect(out).not.toContain("secret");
});
