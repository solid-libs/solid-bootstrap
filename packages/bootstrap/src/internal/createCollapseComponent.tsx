import {createSignal, omit, Show} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {useBootstrapPrefix} from "../ThemeProvider.jsx";
import type {BsProps, PolymorphicProps} from "../types.js";
import {createCollapse, type CollapseOptions} from "./createCollapse.js";
import {clearOnUnmount, TRANSITION_KEYS} from "./createTransition.js";

export interface CollapseBoxProps extends BsProps, CollapseOptions {
  id?: string;
  ref?: JSX.Ref<HTMLElement>;
}

/** An element that collapses, opened by the component around it. */
export function createCollapseComponent<P extends object>(options: {
  prefix: string;
  own: readonly (keyof P & string)[];
  setup: (props: P) => {open: () => boolean; id?: () => string | undefined};
}) {
  return function CollapseBox<T extends ValidComponent = "div">(
    props: PolymorphicProps<T, P & CollapseBoxProps>,
  ) {
    const own = props as P & CollapseBoxProps & {as?: ValidComponent};
    const prefix = useBootstrapPrefix(() => own.bsPrefix, options.prefix);
    const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
    const {open, id} = options.setup(own);
    const [node, setNode] = createSignal<HTMLElement>();
    const collapse = createCollapse(own, {in: open, node});
    clearOnUnmount(collapse.mounted, () => setNode(undefined));
    const rest = omit(
      own as Record<string, unknown>,
      "as",
      "bsPrefix",
      "class",
      "id",
      "ref",
      "appear",
      "mountOnEnter",
      "unmountOnExit",
      "dimension",
      ...TRANSITION_KEYS,
      ...options.own,
    );

    return (
      <Show when={collapse.mounted()}>
        <Tag
          {...rest}
          ref={[setNode, own.ref]}
          id={own.id ?? id?.()}
          class={[own.class, prefix(), collapse.class()]}
        />
      </Show>
    );
  };
}
