import {createUniqueId, omit, useContext} from "solid-js";
import {dynamic, type ComponentProps, type JSX, type ValidComponent} from "@solidjs/web";
import {FormCheck, Switch} from "./FormCheck.jsx";
import {FormContext} from "./FormContext.js";
import {FormControl, FormRange, FormSelect} from "./FormControl.jsx";
import {createColClasses, type ColSizes} from "./internal/breakpoints.js";
import {createBsComponent, createStyledComponent} from "./internal/createBsComponent.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, Element, PolymorphicProps} from "./types.js";

export interface FormGroupOwnProps {
  /** Connects the group's label to its control, by setting their `for` and `id`. */
  controlId?: string;
}

export type FormGroupProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  FormGroupOwnProps
>;

export function FormGroup<T extends ValidComponent = "div">(props: FormGroupProps<T>) {
  const own = props as FormGroupProps<ValidComponent>;
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const context = {
    get controlId() {
      return own.controlId;
    },
  };
  const rest = omit(own, "as", "controlId");
  return (
    <FormContext value={context}>
      <Tag {...rest} />
    </FormContext>
  );
}

export interface FormLabelOwnProps extends BsProps, ColSizes {
  /** Lines the label up with controls in a row. Also makes it a column, sized like `Col`. */
  column?: boolean | "sm" | "lg";
  visuallyHidden?: boolean;
  /** Defaults to the `controlId` of the surrounding `Form.Group`. */
  for?: string;
}

export type FormLabelProps<T extends ValidComponent = "label"> = PolymorphicProps<
  T,
  FormLabelOwnProps
>;

export function FormLabel<T extends ValidComponent = "label">(props: FormLabelProps<T>) {
  const own = props as FormLabelProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "form-label");
  const form = useContext(FormContext);
  const Tag = dynamic<ValidComponent>(() => own.as ?? "label");
  // `bsPrefix` is for the label, not its column classes.
  const sizes = omit(own, "bsPrefix");
  const {classes, keys} = createColClasses(sizes);
  const rest = omit(
    own as Record<string, unknown>,
    "as",
    "bsPrefix",
    "class",
    "column",
    "visuallyHidden",
    "for",
    ...keys,
  );

  return (
    <Tag
      {...rest}
      for={own.for ?? form.controlId}
      class={[
        own.class,
        prefix(),
        {"visually-hidden": !!own.visuallyHidden},
        own.column && [
          "col-form-label",
          typeof own.column === "string" && `col-form-label-${own.column}`,
          classes({fallback: true}),
        ],
      ]}
    />
  );
}

export interface FloatingLabelOwnProps extends BsProps {
  label: Element;
  /** Connects the label to the control. Generated if omitted. */
  controlId?: string;
  children?: Element;
}

export type FloatingLabelProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  FloatingLabelOwnProps
>;

/** A label that moves out of the way of the control's text. The control needs a `placeholder`. */
export function FloatingLabel<T extends ValidComponent = "div">(props: FloatingLabelProps<T>) {
  const own = props as FloatingLabelProps<ValidComponent>;
  const uniqueId = createUniqueId();
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "form-floating");
  const controlId = () => own.controlId ?? uniqueId;
  const rest = omit(own, "as", "bsPrefix", "class", "controlId", "label", "children");
  return (
    <FormGroup {...rest} as={own.as ?? "div"} controlId={controlId()} class={[own.class, prefix()]}>
      {own.children}
      <label for={controlId()}>{own.label}</label>
    </FormGroup>
  );
}

export interface FormTextOwnProps {
  muted?: boolean;
}
export const FormText = createStyledComponent<FormTextOwnProps, "small">({
  as: "small",
  prefix: "form-text",
  own: ["muted"],
  class: ({muted}, prefix) => [prefix, muted && "text-muted"],
});
export const FormFloating = createBsComponent("form-floating");

export interface FormOwnProps {
  /** Shows which controls are valid and invalid, as the browser sees them. */
  validated?: boolean;
  class?: JSX.ClassValue;
}
export type FormProps = ComponentProps<typeof FormRoot<"form">>;

function FormRoot<T extends ValidComponent = "form">(props: PolymorphicProps<T, FormOwnProps>) {
  const own = props as PolymorphicProps<ValidComponent, FormOwnProps>;
  const Tag = dynamic<ValidComponent>(() => own.as ?? "form");
  const rest = omit(own, "as", "class", "validated");
  return <Tag {...rest} class={[own.class, {"was-validated": !!own.validated}]} />;
}

export const Form = Object.assign(FormRoot, {
  Check: FormCheck,
  Control: FormControl,
  Floating: FormFloating,
  FloatingLabel,
  Group: FormGroup,
  Label: FormLabel,
  Range: FormRange,
  Select: FormSelect,
  Switch,
  Text: FormText,
});
