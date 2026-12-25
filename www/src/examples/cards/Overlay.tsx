import {Card} from "solid-bootstrap";
import photo from "../photo.svg";

export default function Overlay() {
  return (
    <Card class="text-white">
      <Card.Img src={photo} alt="" />
      <Card.ImgOverlay>
        <Card.Title>On the picture</Card.Title>
        <Card.Text>Text on top of the image.</Card.Text>
      </Card.ImgOverlay>
    </Card>
  );
}
