import {createSignal, flush, For} from "solid-js";
import {describe, expect, test, vi} from "vitest";
import {userEvent} from "vitest/browser";
import {FloatingLabel, Form, InputGroup, ToggleButton, ToggleButtonGroup} from "../src/index.js";
import {$, render, wait} from "./utils.js";

const input = (selector: string) => $<HTMLInputElement>(selector);
const labelFor = (id: string) => document.querySelector<HTMLLabelElement>(`label[for="${id}"]`);

describe("ids from controlId", () => {
  test("Form.Group connects its label and control", () => {
    const [id, setId] = createSignal("one");
    render(() => (
      <Form.Group controlId={id()}>
        <Form.Label>label</Form.Label>
        <Form.Control class="control" />
      </Form.Group>
    ));
    expect($("label").getAttribute("for")).toBe("one");
    expect($(".control").id).toBe("one");
    setId("two");
    flush();
    expect(input(".control").labels).toHaveLength(1);
    expect($(".control").id).toBe("two");
  });
  test("every control uses it, and an explicit id wins", () => {
    render(() => (
      <Form.Group controlId="group">
        <Form.Select class="a" />
        <Form.Range class="a" />
        <Form.Check class="a" />
        <Form.Control class="b" id="b" />
        <Form.Select class="b" id="b" />
        <Form.Range class="b" id="b" />
        <Form.Label class="b" for="b" />
      </Form.Group>
    ));
    const ids = (selector: string) =>
      [...document.querySelectorAll(selector)].map((e) => e.id || e.getAttribute("for"));
    expect(ids(".a.form-select, .a.form-range, .a input")).toEqual(["group", "group", "group"]);
    expect(ids(".b")).toEqual(["b", "b", "b", "b"]);
  });
  test("FloatingLabel generates one", () => {
    render(() => (
      <>
        <FloatingLabel class="a" label="A">
          <Form.Control placeholder="x" />
        </FloatingLabel>
        <FloatingLabel as="span" class="b" label="B" controlId="mine">
          <Form.Control placeholder="x" />
        </FloatingLabel>
      </>
    ));
    expect($(".a").className).toBe("a form-floating");
    // Bootstrap's CSS needs the label to follow the control.
    expect([...$(".a").children].map((child) => child.localName)).toEqual(["input", "label"]);
    expect(input(".a input").labels![0]!.textContent).toBe("A");
    expect($(".b").localName).toBe("span");
    expect($(".b input").id).toBe("mine");
    expect(labelFor("mine")!.textContent).toBe("B");
  });
});

describe("values", () => {
  test("a controlled text field", async () => {
    const [value, setValue] = createSignal("a");
    render(() => (
      <Form.Control
        id="c"
        value={value()}
        isInvalid={value().length > 2}
        onInput={(event) => setValue(event.currentTarget.value)}
      />
    ));
    await userEvent.fill($("#c"), "abcd");
    expect(input("#c").value).toBe("abcd");
    expect($("#c").classList).toContain("is-invalid");
    setValue("");
    flush();
    expect(input("#c").value).toBe("");
  });
  test("typed text survives validation when the default is uncontrolled", async () => {
    const [invalid, setInvalid] = createSignal(false);
    render(() => <Form.Control id="c" defaultValue="a" isInvalid={invalid()} />);
    await userEvent.fill($("#c"), "typed");
    setInvalid(true);
    flush();
    expect(input("#c").value).toBe("typed");
  });
  test("a select, including options that arrive later", () => {
    const [value, setValue] = createSignal("b");
    const [options, setOptions] = createSignal<string[]>([]);
    render(() => (
      <Form.Select id="s" value={value()} htmlSize={3}>
        <For each={options()}>{(option) => <option value={option}>{option}</option>}</For>
      </Form.Select>
    ));
    setOptions(["a", "b"]);
    flush();
    expect(input("#s").value).toBe("b");
    setValue("a");
    flush();
    expect(input("#s").value).toBe("a");
    expect($("#s").getAttribute("size")).toBe("3");
  });
  test("other attributes and refs reach the control", () => {
    const refs: Element[] = [];
    render(() => (
      <>
        <Form.Control id="a" name="n" htmlSize={42} readonly ref={(e) => refs.push(e)} />
        <Form.Control as="textarea" id="b" rows={3} value="text" ref={(e) => refs.push(e)} />
        <Form.Range id="c" min={1} max={5} value={2} ref={(e) => refs.push(e)} />
      </>
    ));
    expect($("#a").getAttribute("size")).toBe("42");
    expect(input("#a").readOnly).toBe(true);
    expect($<HTMLTextAreaElement>("#b").rows).toBe(3);
    expect(input("#b").value).toBe("text");
    expect([input("#c").type, input("#c").value]).toEqual(["range", "2"]);
    expect(refs.map((element) => element.id)).toEqual(["a", "b", "c"]);
  });
});

describe("Form.Check", () => {
  test.each(["checkbox", "radio", "switch"] as const)("%s", (type) => {
    let ref: HTMLInputElement | undefined;
    render(() => (
      <Form.Check
        type={type}
        id="c"
        name="n"
        value="v"
        defaultChecked
        label="My label"
        title="tip"
        ref={(node) => (ref = node)}
      />
    ));
    expect(ref).toBe($("#c"));
    expect(input("#c").type).toBe(type === "switch" ? "checkbox" : type);
    expect(input("#c").checked).toBe(true);
    expect([input("#c").name, input("#c").value]).toEqual(["n", "v"]);
    expect($("#c").className).toBe("form-check-input");
    const label = labelFor("c")!;
    expect([label.className, label.textContent, label.title]).toEqual([
      "form-check-label",
      "My label",
      "tip",
    ]);
  });
  test("a label works without an id", () => {
    const onChange = vi.fn();
    render(() => (
      <>
        <Form.Check class="a" label="A" onChange={onChange} />
        <Form.Check class="b" label={<b>B</b>} />
      </>
    ));
    $(".a label").click();
    expect(input(".a input").checked).toBe(true);
    expect(input(".b input").checked).toBe(false);
    expect(onChange).toHaveBeenCalledOnce();
    expect($(".b label").innerHTML).toBe("<b>B</b>");
  });
  test("feedback", () => {
    render(() => (
      <>
        <Form.Check label="x" isInvalid feedbackType="invalid" feedback={<i>bad</i>} />
        <Form.Check label="x" feedback="ok" feedbackTooltip />
      </>
    ));
    expect($(".invalid-feedback").innerHTML).toBe("<i>bad</i>");
    // Bootstrap shows it because it follows an invalid control.
    expect(getComputedStyle($(".invalid-feedback")).display).toBe("block");
    expect($(".valid-tooltip").textContent).toBe("ok");
  });
  test("custom content", () => {
    render(() => (
      <Form.Check id="c">
        <Form.Check.Input type="radio" isValid />
        <Form.Check.Label>Custom</Form.Check.Label>
      </Form.Check>
    ));
    expect(document.querySelectorAll("input")).toHaveLength(1);
    expect($(".form-check > #c.is-valid").getAttribute("type")).toBe("radio");
    expect(labelFor("c")!.textContent).toBe("Custom");
  });
  test("as a component", () => {
    const Custom = (props: {class?: unknown; type?: string}) => <input data-custom={props.type} />;
    render(() => <Form.Check as={Custom} />);
    expect($("[data-custom]").dataset.custom).toBe("checkbox");
  });
});

test("InputGroup add-ons", () => {
  render(() => (
    <InputGroup>
      <InputGroup.Checkbox name="a" />
      <InputGroup.Radio name="b" />
    </InputGroup>
  ));
  expect(input(".input-group-text > [name=a]").type).toBe("checkbox");
  expect(input(".input-group-text > [name=b]").type).toBe("radio");
});

describe("ToggleButton", () => {
  test("markup", () => {
    let label: HTMLElement | undefined;
    let control: HTMLElement | undefined;
    render(() => (
      <ToggleButton
        id="t"
        value={1}
        class="mine"
        variant="danger"
        size="lg"
        disabled
        ref={(node) => (label = node)}
        inputRef={(node) => (control = node)}
      >
        Option
      </ToggleButton>
    ));
    expect(control).toBe($("#t"));
    expect(control!.className).toBe("btn-check");
    expect(input("#t").disabled).toBe(true);
    // Bootstrap's CSS needs the label right after the input.
    expect(control!.nextElementSibling).toBe(label);
    expect(label!.className).toBe("mine btn btn-danger btn-lg disabled");
    expect(["role", "tabindex", "type"].filter((name) => label!.hasAttribute(name))).toEqual([]);
  });
  test("uncontrolled, and controlled by a parent that refuses", async () => {
    const onChange = vi.fn();
    render(() => (
      <>
        <ToggleButton id="a" value={1} onChange={onChange}>
          A
        </ToggleButton>
        <ToggleButton id="b" value={1} checked={false} onChange={onChange}>
          B
        </ToggleButton>
      </>
    ));
    labelFor("a")!.click();
    labelFor("b")!.click();
    await wait(0);
    expect(onChange).toHaveBeenCalledTimes(2);
    expect([input("#a").checked, input("#b").checked]).toEqual([true, false]);
  });
  test("controlled by a parent that accepts", async () => {
    const [on, setOn] = createSignal(false);
    render(() => (
      <ToggleButton
        id="a"
        value={1}
        checked={on()}
        onChange={(event) => setOn(event.currentTarget.checked)}
      >
        A
      </ToggleButton>
    ));
    for (const expected of [true, false, true]) {
      labelFor("a")!.click();
      await wait(0);
      expect(input("#a").checked).toBe(expected);
    }
  });
});

describe("ToggleButtonGroup", () => {
  const Buttons = () => (
    <For each={[1, 2, 3]}>
      {(value) => (
        <ToggleButtonGroup.Button id={`b${value}`} value={value}>
          {value}
        </ToggleButtonGroup.Button>
      )}
    </For>
  );
  const checked = () => [1, 2, 3].filter((value) => input(`#b${value}`).checked);

  test("checkboxes", () => {
    const onChange = vi.fn();
    render(() => (
      <ToggleButtonGroup
        class="g"
        type="checkbox"
        defaultValue={[1, 3]}
        vertical
        size="sm"
        {...{onChange}}
      >
        <Buttons />
      </ToggleButtonGroup>
    ));
    expect($(".g").className).toBe("g btn-group-vertical btn-group-sm");
    expect(input("#b1").type).toBe("checkbox");
    expect(input("#b1").name).toBe("");
    expect(checked()).toEqual([1, 3]);
    labelFor("b2")!.click();
    expect(onChange).toHaveBeenLastCalledWith([1, 3, 2], expect.any(Event));
    labelFor("b1")!.click();
    expect(onChange).toHaveBeenLastCalledWith([3, 2], expect.any(Event));
    expect(checked()).toEqual([2, 3]);
  });
  test("radio buttons, with the keyboard", async () => {
    const onChange = vi.fn();
    render(() => (
      <ToggleButtonGroup defaultValue={1} onChange={onChange}>
        <Buttons />
      </ToggleButtonGroup>
    ));
    expect(input("#b1").type).toBe("radio");
    expect(input("#b1").name).not.toBe("");
    expect(input("#b1").name).toBe(input("#b3").name);
    $("#b1").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(2, expect.any(Event));
    expect(checked()).toEqual([2]);
  });
  test("a parent that refuses, then changes the value", () => {
    const [value, setValue] = createSignal(1);
    const [values, setValues] = createSignal([1]);
    const {unmount} = render(() => (
      <ToggleButtonGroup value={value()}>
        <Buttons />
      </ToggleButtonGroup>
    ));
    labelFor("b2")!.click();
    expect(checked()).toEqual([1]);
    setValue(2);
    flush();
    expect(checked()).toEqual([2]);
    unmount();
    render(() => (
      <ToggleButtonGroup type="checkbox" value={values()}>
        <Buttons />
      </ToggleButtonGroup>
    ));
    labelFor("b2")!.click();
    expect(checked()).toEqual([1]);
    setValues([2, 3]);
    flush();
    expect(checked()).toEqual([2, 3]);
  });
  test("a disabled button and a button's own onChange", () => {
    const own = vi.fn();
    const onChange = vi.fn();
    render(() => (
      <ToggleButtonGroup name="n" onChange={onChange}>
        <ToggleButton id="a" value="a" disabled>
          a
        </ToggleButton>
        <ToggleButton id="b" value="b" onChange={own}>
          b
        </ToggleButton>
      </ToggleButtonGroup>
    ));
    labelFor("a")!.click();
    expect(onChange).not.toHaveBeenCalled();
    labelFor("b")!.click();
    expect(own).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledOnce();
    expect(input("#b").name).toBe("n");
  });
});
