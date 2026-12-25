import {Button, Card} from "solid-bootstrap";

export default function Dark() {
  return (
    <Card data-bs-theme="dark" body>
      Dark, whatever the page is.{" "}
      <Button variant="outline-light" size="sm">
        A button
      </Button>
    </Card>
  );
}
