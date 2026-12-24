import {omit, useContext} from "solid-js";
import {dynamic, type JSX, type ValidComponent} from "@solidjs/web";
import {Feedback} from "./Feedback.jsx";
import {FormContext} from "./FormContext.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, PolymorphicProps} from "./types.js";

export interface ValidationProps {
  /** Shows the control as valid. */
  isValid?: boolean;
  /** Shows the control as invalid. */
  isInvalid?: boolean;
}

const validationClass = ({isValid, isInvalid}: ValidationProps) => ({
  "is-valid": !!isValid,
  "is-invalid": !!isInvalid,
});

export interface FormControlOwnProps extends BsProps, ValidationProps {
  size?: "sm" | "lg";
  /** The `size` attribute: the width in characters. */
  htmlSize?: number;
  /** Shows the value as plain text. Use it with `readonly`. */
  plaintext?: boolean;
  type?: string;
  /** Defaults to the `controlId` of the surrounding `Form.Group`. */
  id?: string;
}

export type FormControlProps<T extends ValidComponent = "input"> = PolymorphicProps<
  T,
  FormControlOwnProps
>;

function FormControlRoot<T extends ValidComponent = "input">(props: FormControlProps<T>) {
  const own = props as FormControlProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "form-control");
  const form = useContext(FormContext);
  const Tag = dynamic<ValidComponent>(() => own.as ?? "input");
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "size",
    "htmlSize",
    "plaintext",
    "id",
    "isValid",
    "isInvalid",
  );

  return (
    <Tag
      {...rest}
      id={own.id ?? form.controlId}
      size={own.htmlSize}
      class={[
        own.class,
        own.plaintext ? `${prefix()}-plaintext` : prefix(),
        own.size && `${prefix()}-${own.size}`,
        own.type === "color" && `${prefix()}-color`,
        validationClass(own),
      ]}
    />
  );
}

export const FormControl = Object.assign(FormControlRoot, {Feedback});

export interface FormSelectProps
  extends
    BsProps,
    ValidationProps,
    Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, "class" | "size"> {
  ref?: JSX.Ref<HTMLSelectElement>;
  size?: "sm" | "lg";
  /** The `size` attribute: the number of visible options. */
  htmlSize?: number;
}

export function FormSelect(props: FormSelectProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "form-select");
  const form = useContext(FormContext);
  const rest = omit(props, "bsPrefix", "class", "size", "htmlSize", "id", "isValid", "isInvalid");

  return (
    <select
      {...rest}
      id={props.id ?? form.controlId}
      size={props.htmlSize}
      class={[
        props.class,
        prefix(),
        props.size && `${prefix()}-${props.size}`,
        validationClass(props),
      ]}
    />
  );
}

export interface FormRangeProps
  extends BsProps, Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "class" | "type"> {
  ref?: JSX.Ref<HTMLInputElement>;
}

export function FormRange(props: FormRangeProps) {
  const prefix = useBootstrapPrefix(() => props.bsPrefix, "form-range");
  const form = useContext(FormContext);
  const rest = omit(props, "bsPrefix", "class", "id");
  return (
    <input {...rest} type="range" id={props.id ?? form.controlId} class={[props.class, prefix()]} />
  );
}

export interface FormCheckInputOwnProps extends BsProps, ValidationProps {
  /** Defaults to `checkbox`. */
  type?: "checkbox" | "radio";
  id?: string;
}

export type FormCheckInputProps<T extends ValidComponent = "input"> = PolymorphicProps<
  T,
  FormCheckInputOwnProps
>;

export function FormCheckInput<T extends ValidComponent = "input">(props: FormCheckInputProps<T>) {
  const own = props as FormCheckInputProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "form-check-input");
  const form = useContext(FormContext);
  const Tag = dynamic<ValidComponent>(() => own.as ?? "input");
  const rest = omit(own, "as", "bsPrefix", "class", "type", "id", "isValid", "isInvalid");

  return (
    <Tag
      {...rest}
      type={own.type ?? "checkbox"}
      id={own.id ?? form.controlId}
      class={[own.class, prefix(), validationClass(own)]}
    />
  );
}
