import {Button, Card} from "solid-bootstrap";
import photo from "../photo.svg";

export default function Basic() {
  return (
    <Card style={{width: "18rem"}}>
      <Card.Img variant="top" src={photo} alt="" />
      <Card.Body>
        <Card.Title>Mountains</Card.Title>
        <Card.Subtitle class="mb-2 text-body-secondary">In the morning</Card.Subtitle>
        <Card.Text>Some text about the picture above.</Card.Text>
        <Button>Go there</Button> <Card.Link href="#more">Read more</Card.Link>
      </Card.Body>
    </Card>
  );
}
