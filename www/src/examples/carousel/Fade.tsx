import {For} from "solid-js";
import {Carousel} from "solid-bootstrap";
import photo from "../photo.svg";

export default function Fade() {
  return (
    <Carousel fade interval={null} indicators={false}>
      <For each={["One", "Two"]}>
        {(name) => (
          <Carousel.Item>
            <img class="d-block w-100" src={photo} alt="" />
            <Carousel.Caption>{name}</Carousel.Caption>
          </Carousel.Item>
        )}
      </For>
    </Carousel>
  );
}
