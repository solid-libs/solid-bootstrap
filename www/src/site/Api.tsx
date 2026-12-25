import api from "virtual:api";
import {For, Show} from "solid-js";
import {Table} from "solid-bootstrap";

const slug = (name: string) => `api-${name.toLowerCase().replace(".", "-")}`;

/** Tables of the props of one or more components, read from the library's types by the build. */
export function Api(props: {of: string[]}) {
  return <For each={props.of}>{(name) => <Component name={name} />}</For>;
}

function Component(props: {name: string}) {
  const component = () => {
    const found = api[props.name];
    if (!found) throw new Error(`solid-bootstrap has no component ${props.name}`);
    return found;
  };
  return (
    <section data-api={props.name}>
      <h3 id={slug(props.name)} class="mt-4">
        {props.name}
      </h3>
      <Show when={component().element}>
        {(element) => (
          <p>
            Renders <code>{`<${element()}>`}</code> unless you set <code>as</code>, and passes on
            its other props.
          </p>
        )}
      </Show>
      <Table responsive size="sm" class="api">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Type</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          <For each={component().props}>
            {(prop) => (
              <tr>
                <td>
                  <code>{prop.name}</code>
                  <Show when={prop.required}>
                    {" "}
                    <small class="text-body-secondary">required</small>
                  </Show>
                </td>
                <td>
                  <code class="text-body-secondary">{prop.type}</code>
                </td>
                <td>
                  <Text of={prop.description} />
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </Table>
    </section>
  );
}

/** Text with `code` in backticks. */
function Text(props: {of: string}) {
  return (
    <For each={props.of.split("`")}>
      {(part, index) => <>{index() % 2 ? <code>{part}</code> : part}</>}
    </For>
  );
}
