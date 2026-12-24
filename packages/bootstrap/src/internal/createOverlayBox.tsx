import {createUniqueId, omit, useContext} from "solid-js";
import type {JSX} from "@solidjs/web";
import {OverlayContext, type OverlayInjectedProps} from "../OverlayContext.js";
import {useBootstrapPrefix, useIsRTL} from "../ThemeProvider.jsx";
import type {BsProps, Element} from "../types.js";

export interface OverlayBoxProps
  extends
    BsProps,
    Partial<Pick<OverlayInjectedProps, "placement" | "arrowProps">>,
    Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "style"> {
  style?: JSX.CSSProperties;
  ref?: JSX.Ref<HTMLDivElement>;
}

/** The parts Tooltip and Popover share: the positioned box and its arrow. */
export function createOverlayBox(
  name: "tooltip" | "popover",
  content: (props: {readonly prefix: string; readonly children: Element}) => Element,
) {
  const Content = content;
  return function OverlayBox(props: OverlayBoxProps) {
    const prefix = useBootstrapPrefix(() => props.bsPrefix, name);
    const isRTL = useIsRTL();
    const overlay = useContext(OverlayContext);
    // The trigger refers to the overlay by id.
    const uniqueId = createUniqueId();

    const side = () => (overlay?.placement ?? props.placement ?? "right").split("-")[0];
    const direction = () => {
      if (side() === "left") return isRTL() ? "end" : "start";
      if (side() === "right") return isRTL() ? "start" : "end";
      return side();
    };

    const rest = omit(
      props,
      "bsPrefix",
      "class",
      "style",
      "placement",
      "arrowProps",
      "ref",
      "children",
    );

    return (
      <div
        role="tooltip"
        {...rest}
        ref={[props.ref, overlay?.ref]}
        id={props.id ?? uniqueId}
        x-placement={side()}
        style={{...props.style, ...overlay?.style}}
        class={[props.class, overlay?.class, prefix(), `bs-${name}-${direction()}`]}
      >
        {/* Nothing inside should think it is the overlay itself. */}
        <OverlayContext value={null}>
          <div class={`${name}-arrow`} {...(overlay?.arrowProps ?? props.arrowProps)} />
          <Content prefix={prefix()}>{props.children}</Content>
        </OverlayContext>
      </div>
    );
  };
}
