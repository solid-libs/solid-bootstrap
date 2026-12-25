import {createContext} from "solid-js";
import type {ComponentProps, ValidComponent} from "@solidjs/web";
import {FormCheckInput, type FormCheckInputProps} from "./FormControl.jsx";
import {createBsComponent, createStyledComponent} from "./internal/createBsComponent.jsx";

/** A Dropdown in an input group has no element of its own, which would break the joined borders. */
export const InputGroupContext = createContext(false);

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

const InputGroupBox = createStyledComponent<InputGroupOwnProps, "div">({
  as: "div",
  prefix: "input-group",
  own: ["size", "hasValidation"],
  class: ({size, hasValidation}, prefix) => [
    prefix,
    size && `${prefix}-${size}`,
    {"has-validation": !!hasValidation},
  ],
});

function InputGroupRoot<T extends ValidComponent = "div">(
  props: ComponentProps<typeof InputGroupBox<T>>,
) {
  return (
    <InputGroupContext value={true}>
      <InputGroupBox {...props} />
    </InputGroupContext>
  );
}

export const InputGroup = Object.assign(InputGroupRoot, {
  Text: InputGroupText,
  Checkbox: createAddon("checkbox"),
  Radio: createAddon("radio"),
});
export type InputGroupProps = ComponentProps<typeof InputGroupRoot<"div">>;
