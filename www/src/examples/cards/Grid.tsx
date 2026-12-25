import {For} from "solid-js";
import {Card, Col, Row} from "solid-bootstrap";

export default function Grid() {
  return (
    <Row xs={1} md={3} class="g-3">
      <For each={["One", "Two", "Three", "Four"]}>
        {(name) => (
          <Col>
            <Card body>{name}</Card>
          </Col>
        )}
      </For>
    </Row>
  );
}
