import type {ComponentProps} from "@solidjs/web";
import {FormCheckInput, type FormCheckInputProps} from "./FormControl.jsx";
import {createBsComponent, createStyledComponent} from "./internal/createBsComponent.jsx";

export interface InputGroupOwnProps {
  size?: "sm" | "lg";
  /** Keeps the corners round when a `Feedback` is the last child. */
  hasValidation?: boolean;
}

export const InputGroupText = createBsComponent("input-group-text", "span");

const createAddon = (type: "checkbox" | "radio") => (props: Omit<FormCheckInputProps, "type">) => (
  <InputGroupText>
    <FormCheckInput {...props} type={type} />
  </InputGroupText>
);

export const InputGroup = Object.assign(
  createStyledComponent<InputGroupOwnProps, "div">({
    as: "div",
    prefix: "input-group",
    own: ["size", "hasValidation"],
    class: ({size, hasValidation}, prefix) => [
      prefix,
      size && `${prefix}-${size}`,
      {"has-validation": !!hasValidation},
    ],
  }),
  {Text: InputGroupText, Checkbox: createAddon("checkbox"), Radio: createAddon("radio")},
);
export type InputGroupProps = ComponentProps<typeof InputGroup<"div">>;
