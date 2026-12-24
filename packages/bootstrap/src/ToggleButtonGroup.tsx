import {createUniqueId, flush, omit} from "solid-js";
import {ButtonGroup, type ButtonGroupProps} from "./ButtonGroup.jsx";
import {createControllable} from "./internal/createControllable.js";
import {ToggleButton} from "./ToggleButton.jsx";
import {ToggleButtonContext} from "./ToggleButtonContext.js";

type BaseProps = Omit<ButtonGroupProps, "onChange">;

export interface ToggleButtonRadioProps<T> extends BaseProps {
  /** `radio` (the default) for one value, or `checkbox` for any number of them. */
  type?: "radio";
  /** Generated for radio buttons if omitted. */
  name?: string;
  value?: T;
  defaultValue?: T;
  onChange?: (value: T, event: Event) => void;
}
export interface ToggleButtonCheckboxProps<T> extends BaseProps {
  type: "checkbox";
  name?: string;
  value?: T[];
  defaultValue?: T[];
  onChange?: (value: T[], event: Event) => void;
}
export type ToggleButtonGroupProps<T extends string | number> =
  ToggleButtonRadioProps<T> | ToggleButtonCheckboxProps<T>;

function ToggleButtonGroupRoot<T extends string | number>(props: ToggleButtonGroupProps<T>) {
  const uniqueId = createUniqueId();
  const isRadio = () => props.type !== "checkbox";
  const [value, setValue] = createControllable<T | T[] | undefined, [Event]>(
    () => props.value,
    () => props.defaultValue,
    () => props.onChange as ((value: T | T[] | undefined, event: Event) => void) | undefined,
  );
  const values = () => {
    const current = value();
    return Array.isArray(current) ? current : current === undefined ? [] : [current];
  };
  const syncs = new Set<() => void>();

  const context = {
    get type() {
      return props.type ?? "radio";
    },
    get name() {
      return props.name ?? (isRadio() ? uniqueId : undefined);
    },
    isChecked: (item: string | number) => values().includes(item as T),
    toggle: (toggled: string | number, event: Event) => {
      const item = toggled as T;
      const checked = values().includes(item);
      if (!isRadio()) {
        setValue(checked ? values().filter((other) => other !== item) : [...values(), item], event);
      } else if (!checked) setValue(item, event);
      // Choosing a radio button also unchecks another, so all of them may need correcting.
      flush();
      for (const sync of syncs) sync();
    },
    register: (sync: () => void) => {
      syncs.add(sync);
      return () => void syncs.delete(sync);
    },
  };
  const rest = omit(props, "type", "name", "value", "defaultValue", "onChange") as BaseProps;

  return (
    <ToggleButtonContext value={context}>
      <ButtonGroup {...rest} />
    </ToggleButtonContext>
  );
}

export const ToggleButtonGroup = Object.assign(ToggleButtonGroupRoot, {Button: ToggleButton});
