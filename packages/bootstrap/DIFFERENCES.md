# Differences from react-bootstrap

Compared with react-bootstrap `3.0.0-beta.7` (`c2896bec`).

## Everywhere

- `className` is `class`, and `xClassName` is `xClass`: `backdropClass`, `dialogClass`, `contentClass`, `tabClass`.
  `class` also takes arrays and objects.
- `transition` is `true` or `false`, not a component. The `onEnter` to `onExited` callbacks are the same.
- A component passed as `as` receives your props unchanged. Only elements get the role, focus and disabled handling of
  a button.

- `null` is not accepted for `variant` or `bg`. For no variant class, pass `""`.
- There are no console warnings about conflicting props.

## Accordion and Collapse

- `Collapse` works on its child's DOM element, like `Fade` below. `getDimensionValue` is gone, `dimension` is `height`
  or `width`, and `aria-expanded` is not added to the child: it belongs on the toggle.
- An accordion button gets `aria-controls`. If you give `Accordion.Collapse` its own `id`, pass it to the button too.
- `useAccordionButton` also takes the key as a function, for a key that comes from a prop.
- `onSelect` receives keys as strings. `activeKey={null}` means controlled with nothing open.

## Alert and ProgressBar

- `Alert` also takes the `onEnter` to `onExited` callbacks.
- `ProgressBar` puts `class` on the outer element only. Use `variant` to colour the bar.

## Button

- For a link with other attributes, such as `target`, TypeScript needs `as="a"` as well as `href`.
- A disabled link has no `href`, and its `onClick` is not called.

## Carousel

- Items must be `Carousel.Item`s. A component that returns one is fine.
- `apiRef` receives `{next, prev}`. `ref` is the element.
- The controls are buttons, not links.
- In a right-to-left page the timer still goes to the next item. The arrow keys and swipes are mirrored.
- Only a mouse or pen pauses it by hovering. A touch pauses it for one more interval.

## Dropdown, DropdownButton, SplitButton and NavDropdown

- `popperConfig` is `floatingConfig`: options for Floating UI's `computePosition`.
- Escape closes the menu wherever the focus is, but not the modal the menu is in. With `autoClose` set to `false` or
  `inside`, Escape goes to the modal instead.
- An active item has `aria-current`, as in Bootstrap's documentation, not `aria-selected`.
- `onSelect` is not called for an item with no `eventKey` or `href`. The menu still closes.
- `focusFirstItemOnShow` does not depend on `autoClose`. `autoClose` never stops the menu from opening.
- A custom `as` for `Dropdown.Menu` does not receive `show`, `close` or `align`.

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

## Navbar

- `defaultExpanded` is the uncontrolled version of `expanded`.
- The toggle has `aria-expanded`.

## Nav and Tabs

- The Home and End keys work too.
- `Tabs` generates an `id` if you do not give one.

## Offcanvas

- With `responsive`, and in `Navbar.Offcanvas`, the content stays where it is written and is never recreated, as in
  Bootstrap itself. `container` is not used then.
- It uses Bootstrap's `showing` and `hiding` classes, not `offcanvas-toggling`.
- With `scroll` it has no `aria-modal`, because the page behind it is still usable.
- `ref` is the element, and `manager` is gone.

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

## Toast

- A closed toast is removed even with `animation={false}`.
- `transition` is gone. Use `animation`.

## ToggleButton and ToggleButtonGroup

- `id`, and a radio group's `name`, are generated if you do not give them.
- A `ToggleButton` outside a group works without `checked`, like a normal checkbox.

## ThemeProvider

- `createBootstrapComponent` is not provided.
