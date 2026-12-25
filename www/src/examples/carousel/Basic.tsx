import {For} from "solid-js";
import {Carousel} from "solid-bootstrap";
import photo from "../photo.svg";

export default function Basic() {
  return (
    <Carousel>
      <For each={["First", "Second", "Third"]}>
        {(name) => (
          <Carousel.Item>
            <img class="d-block w-100" src={photo} alt="" />
            <Carousel.Caption>
              <h3>{name} slide</h3>
              <p>With a caption.</p>
            </Carousel.Caption>
          </Carousel.Item>
        )}
      </For>
    </Carousel>
  );
}
