import {useLocation} from "@solidjs/router";
import type {JSX} from "@solidjs/web";
import {createSignal, For} from "solid-js";
import {Button, Container, Nav, Navbar, Offcanvas} from "solid-bootstrap";
import {sections} from "../pages.js";
import {url} from "./url.js";

export function Layout(props: {children?: JSX.Element}) {
  const location = useLocation();
  const [menu, setMenu] = createSignal(false);
  return (
    <>
      <a class="visually-hidden-focusable position-absolute p-2" href="#content">
        Skip to content
      </a>
      <Navbar sticky="top" class="site-header bg-body-tertiary border-bottom">
        <Container fluid="xxl">
          <Button
            variant="link"
            class="d-lg-none p-0 me-3"
            aria-label="Open the menu"
            aria-controls="menu"
            onClick={() => setMenu(true)}
          >
            <span class="navbar-toggler-icon" />
          </Button>
          <Navbar.Brand link href={url("/")} class="me-auto">
            <img src={url("logo.svg")} alt="" width="28" height="26" class="me-2" />
            Solid-Bootstrap
          </Navbar.Brand>
          <Nav>
            <Nav.Link href="https://github.com/solid-libs/solid-bootstrap">GitHub</Nav.Link>
            <Nav.Link as="button" type="button" onClick={switchTheme}>
              Light / dark
            </Nav.Link>
          </Nav>
        </Container>
      </Navbar>
      <Container fluid="xxl" class="d-lg-flex gap-5">
        <Offcanvas
          id="menu"
          responsive="lg"
          show={menu()}
          onHide={() => setMenu(false)}
          aria-label="Pages"
          class="site-menu"
        >
          <Offcanvas.Header closeButton>
            <Offcanvas.Title>Pages</Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body class="d-block py-lg-4">
            <For each={sections}>
              {(section) => (
                <nav class="mb-3" aria-label={section.title}>
                  <strong class="d-block mb-1">{section.title}</strong>
                  <Nav class="flex-column" activeKey={location.pathname}>
                    <For each={section.pages}>
                      {(page) => (
                        <Nav.Link
                          link
                          href={url(page.path)}
                          class="py-1"
                          onClick={() => setMenu(false)}
                        >
                          {page.title}
                        </Nav.Link>
                      )}
                    </For>
                  </Nav>
                </nav>
              )}
            </For>
          </Offcanvas.Body>
        </Offcanvas>
        <main id="content" class="site-content py-4" tabindex="-1">
          {props.children}
        </main>
      </Container>
    </>
  );
}

function switchTheme() {
  const {dataset} = document.documentElement;
  dataset.bsTheme = dataset.bsTheme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", dataset.bsTheme);
}
