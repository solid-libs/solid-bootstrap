import {renderToString} from "@solidjs/web";
import {expect, test} from "vitest";
import {Button, Fade, Modal, OverlayTrigger, Tab, Tabs, Tooltip} from "../../src/index.js";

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
