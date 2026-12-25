import {For} from "solid-js";
import {Col, Container, Row} from "solid-bootstrap";

export default function RowColumns() {
  return (
    <Container class="demo-grid">
      <Row xs={2} md={4}>
        <For each={[1, 2, 3, 4]}>{(number) => <Col>{number}</Col>}</For>
      </Row>
    </Container>
  );
}
