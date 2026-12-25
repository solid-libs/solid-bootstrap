import {Col, Image, Row} from "solid-bootstrap";
import photo from "../photo.svg";

export default function Shapes() {
  return (
    <Row>
      <Col xs={4}>
        <Image src={photo} alt="" fluid rounded />
      </Col>
      <Col xs={4}>
        <Image src={photo} alt="" width={100} height={100} roundedCircle />
      </Col>
      <Col xs={4}>
        <Image src={photo} alt="" fluid thumbnail />
      </Col>
    </Row>
  );
}
