import {createSignal, For} from "solid-js";
import {Pagination} from "solid-bootstrap";

export default function Basic() {
  const [page, setPage] = createSignal(2);
  return (
    <Pagination>
      <Pagination.Prev disabled={page() === 1} onClick={() => setPage(page() - 1)} />
      <For each={[1, 2, 3, 4]}>
        {(number) => (
          <Pagination.Item active={number === page()} onClick={() => setPage(number)}>
            {number}
          </Pagination.Item>
        )}
      </For>
      <Pagination.Next disabled={page() === 4} onClick={() => setPage(page() + 1)} />
    </Pagination>
  );
}
