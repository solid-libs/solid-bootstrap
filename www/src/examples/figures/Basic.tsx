import {Figure} from "solid-bootstrap";
import photo from "../photo.svg";

export default function Basic() {
  return (
    <Figure>
      <Figure.Image width={300} src={photo} alt="Mountains" rounded />
      <Figure.Caption>Mountains in the morning.</Figure.Caption>
    </Figure>
  );
}
