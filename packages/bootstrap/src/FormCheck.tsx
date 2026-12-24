import {children, createUniqueId, omit, Show, useContext} from "solid-js";
import type {JSX, ValidComponent} from "@solidjs/web";
import {Feedback, type FeedbackType} from "./Feedback.jsx";
import {FormContext} from "./FormContext.js";
import {FormCheckInput, type ValidationProps} from "./FormControl.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, Element} from "./types.js";

export interface FormCheckLabelProps
  extends BsProps, Omit<JSX.LabelHTMLAttributes<HTMLLabelElement>, "class"> {
  ref?: JSX.Ref<HTMLLabelElement>;
}

export function FormCheckLabel(props: FormCheckLabelProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "form-check-label");
  const form = useContext(FormContext);
  const rest = omit(props, "bsPrefix", "class", "for");
  return <label {...rest} for={props.for ?? form.controlId} class={[props.class, prefix()]} />;
}

export interface FormCheckProps
  extends
    BsProps,
    ValidationProps,
    Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "class" | "type" | "title" | "id" | "label"> {
  /** The `<input>`. Other props go there too, except `class` and `style`. */
  ref?: JSX.Ref<HTMLInputElement>;
  /** Replaces the `<input>` element. */
  as?: ValidComponent;
  /** Replaces `form-switch`. */
  bsSwitchPrefix?: string;
  /** Defaults to `checkbox`. */
  type?: "checkbox" | "radio" | "switch";
  /** Generated if there is no surrounding `controlId`. */
  id?: string;
  label?: Element;
  /** Tooltip for the label. */
  title?: string;
  /** On one line with other checks. */
  inline?: boolean;
  /** Puts the control after the label. */
  reverse?: boolean;
  feedback?: Element;
  feedbackType?: FeedbackType;
  feedbackTooltip?: boolean;
  /** Replaces the content, for layouts built from `Form.Check.Input` and `Form.Check.Label`. */
  children?: Element;
}

function FormCheckRoot(props: FormCheckProps) {
  const uniqueId = createUniqueId();
  const parent = useContext(FormContext);
  const context = {
    get controlId() {
      return props.id ?? parent.controlId ?? uniqueId;
    },
  };
  return (
    <FormContext value={context}>
      <Check {...props} />
    </FormContext>
  );
}

function Check(props: FormCheckProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "form-check");
  const switchPrefix = useBootstrapPrefix(() => props.bsSwitchPrefix, "form-switch");
  const content = children(() => props.children);
  const label = children(() => props.label);
  const feedback = children(() => props.feedback);
  const hasLabel = () => {
    const value = label();
    return value != null && value !== false;
  };
  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "style",
    "bsSwitchPrefix",
    "type",
    "id",
    "label",
    "title",
    "inline",
    "reverse",
    "feedback",
    "feedbackType",
    "feedbackTooltip",
    "children",
  );

  return (
    <div
      style={props.style}
      class={[
        props.class,
        {
          [prefix()]: hasLabel() || !!content(),
          [`${prefix()}-inline`]: !!props.inline,
          [`${prefix()}-reverse`]: !!props.reverse,
          [switchPrefix()]: props.type === "switch",
        },
      ]}
    >
      <Show
        when={content()}
        fallback={
          <>
            <FormCheckInput {...rest} type={props.type === "radio" ? "radio" : "checkbox"} />
            <Show when={hasLabel()}>
              <FormCheckLabel title={props.title}>{label()}</FormCheckLabel>
            </Show>
            <Show when={feedback()}>
              <Feedback type={props.feedbackType} tooltip={props.feedbackTooltip}>
                {feedback()}
              </Feedback>
            </Show>
          </>
        }
      >
        {content()}
      </Show>
    </div>
  );
}

export const FormCheck = Object.assign(FormCheckRoot, {
  Input: FormCheckInput,
  Label: FormCheckLabel,
});

export type SwitchProps = Omit<FormCheckProps, "type">;

export const Switch = Object.assign(
  (props: SwitchProps) => <FormCheck {...props} type="switch" />,
  {Input: FormCheckInput, Label: FormCheckLabel},
);
