# Differences from react-bootstrap

Compared with react-bootstrap `3.0.0-beta.7` (`c2896bec`), for the components that exist so far.

## Everywhere

- `className` is `class`, and `xClassName` is `xClass`: `backdropClass`, `dialogClass`, `contentClass`, `tabClass`.
  `class` also takes arrays and objects.
- `transition` is `true` or `false`, not a component. The `onEnter` to `onExited` callbacks are the same.
- A component passed as `as` receives your props unchanged. Only elements get the role, focus and disabled handling of
  a button.

- `null` is not accepted for `variant` or `bg`. For no variant class, pass `""`.
- There are no console warnings about conflicting props.

## Alert and ProgressBar

- `Alert` also takes the `onEnter` to `onExited` callbacks.
- `ProgressBar` puts `class` on the outer element only. Use `variant` to colour the bar.

## Button

- For a link with other attributes, such as `target`, TypeScript needs `as="a"` as well as `href`.
- A disabled link has no `href`, and its `onClick` is not called.

## Fade

- It works on its child's DOM element. A function child, `{(fade) => <div class={fade.class} />}`, also gives
  server-rendered HTML the right classes.
- Other props are not passed to the child.

## Forms

- `onChange` is the browser's own event, which text fields send when they lose focus. Use `onInput` to follow typing.
- A `value` is written back whenever another prop of the control changes. Update its signal on every `onInput`, or use
  `defaultValue`.
- HTML attributes have their HTML names: `for`, `readonly`, `novalidate`.
- `Form.Check` and `FloatingLabel` generate an `id` if you do not give one, so their labels always work.
- `Form.Check` with children always has the `form-check` class, even without a `Form.Check.Label`.
- `Form.Label` with `column` keeps its `as`.

## Layout

- Custom breakpoint props need a spread in TypeScript: `<Col {...{tablet: 6}} />`.
- Breakpoint names from `ThemeProvider` are read once, when a component is created.

## ListGroup

- An `action` item is `type="button"`, so it does not submit a form.

## Modal

- `ref` is the `.modal` element, not an object with a `dialog` property.
- `manager` is gone.
- Only the Tab key is kept inside. Focus moved by a click or a script is left alone, so date pickers and other widgets
  that attach to `<body>` work.
- Escape is ignored if something else has already called `preventDefault()` on it.
- Focus goes to an `[autofocus]` element if there is one, then to the first control.

## Nav and Tabs

- The Home and End keys work too.
- `Tabs` generates an `id` if you do not give one.
- `Nav` does not know about `Navbar` yet. It arrives in phase 3.

## Overlay, OverlayTrigger, Tooltip and Popover

- `popperConfig` is `floatingConfig`: options for Floating UI's `computePosition`.
- Custom overlays must be a function, `{(props) => <div ref={props.ref} class={props.class} style={props.style} />}`.
  The `popper`, `show` and `hasDoneInitialMeasure` values are not passed.
- An overlay with no target stays invisible.
- `offset` is a pair of numbers, not a function.
- The child of `OverlayTrigger` needs no `ref` forwarding. A function child receives only `ref`, because events are
  attached to the element.
- Tooltips and popovers get an `id` if you do not give one, so the trigger always has `aria-describedby`.
- `onToggle` is not called when nothing would change.
- With `rootClose`, Escape closes the overlay but not the modal it is in.

## Pagination

- `linkClassName` is `linkClass`.
- Active and disabled items have no `href`, and `onClick` is not called for a disabled one.

## ToggleButton and ToggleButtonGroup

- `id`, and a radio group's `name`, are generated if you do not give them.
- A `ToggleButton` outside a group works without `checked`, like a normal checkbox.

## ThemeProvider

- `createBootstrapComponent` is not provided.
