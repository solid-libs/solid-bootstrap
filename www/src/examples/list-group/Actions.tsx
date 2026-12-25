import {ListGroup} from "solid-bootstrap";

export default function Actions() {
  return (
    <ListGroup defaultActiveKey="#inbox">
      <ListGroup.Item action href="#inbox">
        Inbox
      </ListGroup.Item>
      <ListGroup.Item action href="#sent">
        Sent
      </ListGroup.Item>
      <ListGroup.Item action onClick={() => alert("Clicked")}>
        A button
      </ListGroup.Item>
    </ListGroup>
  );
}
