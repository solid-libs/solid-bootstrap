import {Table} from "solid-bootstrap";

export default function Basic() {
  return (
    <Table striped bordered hover class="mb-0">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">City</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Sam</td>
          <td>Oslo</td>
        </tr>
        <tr>
          <td>Kim</td>
          <td>Lima</td>
        </tr>
      </tbody>
    </Table>
  );
}
