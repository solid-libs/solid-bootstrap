import {createSignal, For} from "solid-js";
import {Button, Carousel} from "solid-bootstrap";
import photo from "../photo.svg";

export default function Controlled() {
  const [index, setIndex] = createSignal(0);
  return (
    <>
      <Carousel activeIndex={index()} onSelect={setIndex} interval={null}>
        <For each={["One", "Two", "Three"]}>
          {(name) => (
            <Carousel.Item>
              <img class="d-block w-100" src={photo} alt="" />
              <Carousel.Caption>{name}</Carousel.Caption>
            </Carousel.Item>
          )}
        </For>
      </Carousel>
      <Button class="mt-3" onClick={() => setIndex(0)}>
        Back to the first
      </Button>
    </>
  );
}
