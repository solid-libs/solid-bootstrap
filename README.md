# Solid-Bootstrap

[Bootstrap 5](https://getbootstrap.com/) components for [Solid](https://www.solidjs.com/), with an API close to
[React-Bootstrap](https://react-bootstrap.github.io/). No bootstrap.js or jQuery.

> **Version 2 is in development.** It is a new implementation for Solid 2, and the interactive components after Modal, Tabs and tooltips (Dropdown, Navbar, Accordion and others) do not exist yet. For
> Solid 1, use `solid-bootstrap@1`: its code is on the `v1` branch and its documentation is
> [here](https://solid-libs.github.io/solid-bootstrap/).

## Use

```sh
npm install solid-bootstrap bootstrap
```

```tsx
import "bootstrap/dist/css/bootstrap.css";
import {createSignal} from "solid-js";
import {Button, Modal} from "solid-bootstrap";

export function Example() {
  const [show, setShow] = createSignal(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Open</Button>
      <Modal show={show()} onHide={() => setShow(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Hello</Modal.Title>
        </Modal.Header>
        <Modal.Body>Any Solid content, including date pickers.</Modal.Body>
      </Modal>
    </>
  );
}
```

It works with the standard, unmodified Bootstrap 5.3 CSS, and with server rendering.

[Differences from React-Bootstrap](packages/bootstrap/DIFFERENCES.md) lists what to expect if you know its API.

## Browsers

Chrome and Edge 105, Firefox 106, and Safari 17.4, or later. These come from the browser features the library uses; the
tests run in current versions only.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The [plan](SOLID2-PLAN.md) shows what is done and what is next.
