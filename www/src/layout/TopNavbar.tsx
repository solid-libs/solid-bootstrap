import {Link} from "@solidjs/router";
import {Component} from "solid-js";
import {Container, Nav, Navbar} from "solid-bootstrap";
import {Bootstrap, Github, SolidBW} from "../icons";
import styles from "./TopNavbar.module.css";

const baseUrl = import.meta.env.BASE_URL;

const TopNavbar: Component = () => (
  <>
    <div class="alert alert-warning rounded-0 border-0 text-center mb-0 py-2">
      This is version 1, for Solid 1. Using Solid 2?{" "}
      <a class="alert-link" href="/solid-bootstrap/" target="_self">
        See version 2
      </a>
      .
    </div>
    <Navbar collapseOnSelect expand="lg" bg="dark" variant="dark" class={styles.Navbar}>
      <Container>
        <Navbar.Brand as={Link} href="/">
          <img
            alt=""
            src={baseUrl + "logo.svg"}
            width="30"
            height="30"
            class="d-inline-block align-top"
          />{" "}
          Solid-Bootstrap
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="responsive-navbar-nav" />
        <Navbar.Collapse id="responsive-navbar-nav">
          <Nav class="me-auto">
            <Nav.Link as={Link} href="/">
              Home
            </Nav.Link>
            <Nav.Link as={Link} href="/getting-started">
              Getting started
            </Nav.Link>
            <Nav.Link as={Link} href="/components/accordion">
              Components
            </Nav.Link>
          </Nav>
          <Nav>
            <Nav.Link
              href="https://github.com/solid-libs/solid-bootstrap"
              target="_blank"
              rel="noopener"
            >
              <Github height={24} />
            </Nav.Link>
            <Nav.Link eventKey={3} href="https://www.solidjs.com/" target="_blank" rel="noopener">
              <SolidBW height={24} />
            </Nav.Link>
            <Nav.Link eventKey={2} href="https://getbootstrap.com/" target="_blank" rel="noopener">
              <Bootstrap height={24} />
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  </>
);
export default TopNavbar;
