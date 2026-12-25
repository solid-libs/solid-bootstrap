import {createCollapse, type CollapseOptions} from "./internal/createCollapse.js";
import {createTransitionChild, type TransitionChildren} from "./internal/createTransitionChild.js";

export interface CollapseProps extends CollapseOptions {
  /** Shows the child. */
  in?: boolean;
  /**
   * One element, or a function that receives the class to apply. The function form also gives
   * server-rendered HTML the right classes.
   */
  children: TransitionChildren;
}

export function Collapse(props: CollapseProps) {
  const collapse = createCollapse(props, {in: () => props.in});
  const child = createTransitionChild({
    child: () => props.children,
    mounted: collapse.mounted,
    class: collapse.class,
    managed: ["collapse", "collapsing", "show", "collapse-horizontal"],
  });
  collapse.attach(child.node);
  return <>{child.resolved()}</>;
}
