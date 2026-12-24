import {createUniqueId, omit, onSettled, useContext} from "solid-js";
import type {JSX} from "@solidjs/web";
import {buttonClass} from "./Button.jsx";
import {callHandler} from "./internal/events.js";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import {ToggleButtonContext} from "./ToggleButtonContext.js";
import type {BsProps, ButtonVariant} from "./types.js";

export interface ToggleButtonProps
  extends BsProps, Omit<JSX.LabelHTMLAttributes<HTMLLabelElement>, "class" | "onChange" | "for"> {
  ref?: JSX.Ref<HTMLLabelElement>;
  inputRef?: JSX.Ref<HTMLInputElement>;
  /** Set by the surrounding group, if there is one. */
  type?: "checkbox" | "radio";
  /** Id of the `<input>`. Generated if omitted. */
  id?: string;
  name?: string;
  value: string | number;
  checked?: boolean;
  disabled?: boolean;
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>;
  /** Defaults to `primary`. Pass an empty string for no variant class. */
  variant?: ButtonVariant;
  size?: "sm" | "lg";
}

/** A checkbox or radio button that looks like a button. `bsPrefix` replaces `btn-check`. */
export function ToggleButton(props: ToggleButtonProps) {
  const uniqueId = createUniqueId();
  const group = useContext(ToggleButtonContext);
  const inputPrefix = useBootstrapPrefix(() => props.bsPrefix, "btn-check");
  const prefix = useBootstrapPrefix(() => undefined, "btn");
  const id = () => props.id ?? uniqueId;
  const checked = () => (group ? group.isChecked(props.value) : props.checked);
  let input!: HTMLInputElement;

  /** Undoes the browser's own change if the parent did not accept it. */
  const sync = () => {
    const wanted = checked();
    if (wanted !== undefined) input.checked = wanted;
  };
  onSettled(() => group?.register(sync));

  const onChange = (event: Parameters<JSX.EventHandler<HTMLInputElement, Event>>[0]) => {
    callHandler(props.onChange, event);
    if (group) group.toggle(props.value, event);
    else queueMicrotask(sync);
  };
  const rest = omit(
    props,
    "bsPrefix",
    "class",
    "inputRef",
    "type",
    "id",
    "name",
    "value",
    "checked",
    "disabled",
    "onChange",
    "variant",
    "size",
  );

  return (
    <>
      <input
        ref={[(node) => (input = node), props.inputRef]}
        class={inputPrefix()}
        type={group?.type ?? props.type ?? "checkbox"}
        id={id()}
        name={props.name ?? group?.name}
        value={props.value}
        autocomplete="off"
        checked={checked()}
        disabled={props.disabled}
        onChange={onChange}
      />
      <label
        {...rest}
        for={id()}
        class={[buttonClass(props, prefix()), {disabled: !!props.disabled}]}
      />
    </>
  );
}
