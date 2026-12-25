import type {JSX} from "@solidjs/web";

/** The build fills in the children: the component, and its highlighted source. */
export function Example(props: {name: string; children?: JSX.Element}) {
  return (
    <div class="example border rounded mb-4" data-example={props.name}>
      {props.children}
    </div>
  );
}
