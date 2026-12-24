# Differences from react-bootstrap

Compared with react-bootstrap `3.0.0-beta.7` (`c2896bec`), for the components that exist so far.

## Everywhere

- `className` is `class`, and `xClassName` is `xClass`: `backdropClass`, `dialogClass`, `contentClass`, `tabClass`.
  `class` also takes arrays and objects.
- `transition` is `true` or `false`, not a component. The `onEnter` to `onExited` callbacks are the same.
- A component passed as `as` receives your props unchanged. Only elements get the role, focus and disabled handling of
  a button.

## Button

- For a link with other attributes, such as `target`, TypeScript needs `as="a"` as well as `href`.
- A disabled link has no `href`, and its `onClick` is not called.
- For no variant class, pass `variant=""`. `null` is not accepted.

## Fade

- It works on its child's DOM element. A function child, `{(fade) => <div class={fade.class} />}`, also gives
  server-rendered HTML the right classes.
- Other props are not passed to the child.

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
- `Nav` does not know about `Navbar` or `CardHeader` yet. They arrive in later phases.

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

## ThemeProvider

- `createBootstrapComponent` is not provided.
