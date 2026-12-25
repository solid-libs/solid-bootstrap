import {Ratio} from "solid-bootstrap";

export default function Basic() {
  return (
    <div style={{width: "20rem"}}>
      <Ratio aspectRatio="16x9">
        <div class="bg-primary-subtle p-2">Always 16 by 9</div>
      </Ratio>
    </div>
  );
}
