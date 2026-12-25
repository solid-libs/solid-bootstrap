import {onSettled} from "solid-js";
import {Button} from "solid-bootstrap";
import {forward} from "../version1.js";
import {pagePath, url} from "./url.js";

export function Home() {
  onSettled(() => {
    document.title = "Solid-Bootstrap";
  });
  return (
    <div class="py-5 text-center">
      <img src={url("logo.svg")} alt="" width="120" height="112" class="mb-4" />
      <h1 class="display-4">Solid-Bootstrap</h1>
      <p class="lead mb-4">Bootstrap 5 components for Solid 2.</p>
      <Button as="a" link href={url("getting-started/introduction")} size="lg" class="me-2">
        Get started
      </Button>
      <Button as="a" link href={url("components/modal")} size="lg" variant="outline-secondary">
        See a component
      </Button>
      <p class="mt-4">
        Using Solid 1? See <a href={url("v1/")}>version 1</a>.
      </p>
      <ul class="list-unstyled mt-5">
        <li>Works with Bootstrap's own, unmodified CSS.</li>
        <li>No bootstrap.js and no jQuery.</li>
        <li>An API close to React-Bootstrap's.</li>
      </ul>
    </div>
  );
}

export function NotFound() {
  onSettled(() => {
    document.title = "Page not found – Solid-Bootstrap";
    const page = forward(pagePath(location.pathname));
    if (page) location.replace(url(page) + location.hash);
  });
  return (
    <>
      <h1>Page not found</h1>
      <p>
        There is nothing at this address. Try the{" "}
        <a link href={url("getting-started/introduction")}>
          introduction
        </a>
        , or <a href={url("v1/")}>version 1</a> if you use Solid 1.
      </p>
    </>
  );
}
