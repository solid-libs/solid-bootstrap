import {Pagination} from "solid-bootstrap";

export default function All() {
  return (
    <Pagination size="sm">
      <Pagination.First href="#1" />
      <Pagination.Prev href="#4" />
      <Pagination.Item href="#1">1</Pagination.Item>
      <Pagination.Ellipsis disabled />
      <Pagination.Item active>5</Pagination.Item>
      <Pagination.Next href="#6" />
      <Pagination.Last href="#9" />
    </Pagination>
  );
}
