import {For} from "solid-js";
import {Table} from "solid-bootstrap";

export default function Responsive() {
  return (
    <Table responsive size="sm" variant="dark">
      <thead>
        <tr>
          <For each={Array.from({length: 14}, (_, index) => index + 1)}>
            {(number) => (
              <th scope="col" class="text-nowrap">
                Column {number}
              </th>
            )}
          </For>
        </tr>
      </thead>
      <tbody>
        <tr>
          <For each={Array.from({length: 14}, (_, index) => index + 1)}>
            {(number) => <td>Cell {number}</td>}
          </For>
        </tr>
      </tbody>
    </Table>
  );
}
