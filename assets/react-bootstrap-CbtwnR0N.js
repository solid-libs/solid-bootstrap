import{n as e,t}from"./mdx-runtime-B7ZAtqEY.js";function n(n){let r={code:`code`,h1:`h1`,h2:`h2`,li:`li`,p:`p`,ul:`ul`,...n.components};return e(t,{children:[e(r.h1,{id:`differences-from-react-bootstrap`,children:`Differences from react-bootstrap`}),`
`,e(r.p,{children:[`Compared with react-bootstrap `,e(r.code,{children:`3.0.0-beta.7`}),` (`,e(r.code,{children:`c2896bec`}),`).`]}),`
`,e(r.h2,{id:`everywhere`,children:`Everywhere`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[`
`,e(r.p,{children:[e(r.code,{children:`className`}),` is `,e(r.code,{children:`class`}),`, and `,e(r.code,{children:`xClassName`}),` is `,e(r.code,{children:`xClass`}),`: `,e(r.code,{children:`backdropClass`}),`, `,e(r.code,{children:`dialogClass`}),`, `,e(r.code,{children:`contentClass`}),`, `,e(r.code,{children:`tabClass`}),`.
`,e(r.code,{children:`class`}),` also takes arrays and objects.`]}),`
`]}),`
`,e(r.li,{children:[`
`,e(r.p,{children:[e(r.code,{children:`transition`}),` is `,e(r.code,{children:`true`}),` or `,e(r.code,{children:`false`}),`, not a component. The `,e(r.code,{children:`onEnter`}),` to `,e(r.code,{children:`onExited`}),` callbacks are the same.`]}),`
`]}),`
`,e(r.li,{children:[`
`,e(r.p,{children:[`A component passed as `,e(r.code,{children:`as`}),` receives your props unchanged. Only elements get the role, focus and disabled handling of
a button.`]}),`
`]}),`
`,e(r.li,{children:[`
`,e(r.p,{children:[e(r.code,{children:`null`}),` is not accepted for `,e(r.code,{children:`variant`}),` or `,e(r.code,{children:`bg`}),`. For no variant class, pass `,e(r.code,{children:`""`}),`.`]}),`
`]}),`
`,e(r.li,{children:[`
`,e(r.p,{children:`There are no console warnings about conflicting props.`}),`
`]}),`
`]}),`
`,e(r.h2,{id:`accordion-and-collapse`,children:`Accordion and Collapse`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`Collapse`}),` works on its child's DOM element, like `,e(r.code,{children:`Fade`}),` below. `,e(r.code,{children:`getDimensionValue`}),` is gone, `,e(r.code,{children:`dimension`}),` is `,e(r.code,{children:`height`}),`
or `,e(r.code,{children:`width`}),`, and `,e(r.code,{children:`aria-expanded`}),` is not added to the child: it belongs on the toggle.`]}),`
`,e(r.li,{children:[`An accordion button gets `,e(r.code,{children:`aria-controls`}),`. If you give `,e(r.code,{children:`Accordion.Collapse`}),` its own `,e(r.code,{children:`id`}),`, pass it to the button too.`]}),`
`,e(r.li,{children:[e(r.code,{children:`useAccordionButton`}),` also takes the key as a function, for a key that comes from a prop.`]}),`
`,e(r.li,{children:[e(r.code,{children:`onSelect`}),` receives keys as strings. `,e(r.code,{children:`activeKey={null}`}),` means controlled with nothing open.`]}),`
`]}),`
`,e(r.h2,{id:`alert-and-progressbar`,children:`Alert and ProgressBar`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`Alert`}),` also takes the `,e(r.code,{children:`onEnter`}),` to `,e(r.code,{children:`onExited`}),` callbacks.`]}),`
`,e(r.li,{children:[e(r.code,{children:`ProgressBar`}),` puts `,e(r.code,{children:`class`}),` on the outer element only. Use `,e(r.code,{children:`variant`}),` to colour the bar.`]}),`
`]}),`
`,e(r.h2,{id:`button`,children:`Button`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[`For a link with other attributes, such as `,e(r.code,{children:`target`}),`, TypeScript needs `,e(r.code,{children:`as="a"`}),` as well as `,e(r.code,{children:`href`}),`.`]}),`
`,e(r.li,{children:[`A disabled link has no `,e(r.code,{children:`href`}),`, and its `,e(r.code,{children:`onClick`}),` is not called.`]}),`
`]}),`
`,e(r.h2,{id:`carousel`,children:`Carousel`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[`Items must be `,e(r.code,{children:`Carousel.Item`}),`s. A component that returns one is fine.`]}),`
`,e(r.li,{children:[e(r.code,{children:`apiRef`}),` receives `,e(r.code,{children:`{next, prev}`}),`. `,e(r.code,{children:`ref`}),` is the element.`]}),`
`,e(r.li,{children:`The controls are buttons, not links.`}),`
`,e(r.li,{children:`In a right-to-left page the timer still goes to the next item. The arrow keys and swipes are mirrored.`}),`
`,e(r.li,{children:`Only a mouse or pen pauses it by hovering. A touch pauses it for one more interval.`}),`
`]}),`
`,e(r.h2,{id:`dropdown-dropdownbutton-splitbutton-and-navdropdown`,children:`Dropdown, DropdownButton, SplitButton and NavDropdown`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`popperConfig`}),` is `,e(r.code,{children:`floatingConfig`}),`: options for Floating UI's `,e(r.code,{children:`computePosition`}),`.`]}),`
`,e(r.li,{children:[`Escape closes the menu wherever the focus is, but not the modal the menu is in. With `,e(r.code,{children:`autoClose`}),` set to `,e(r.code,{children:`false`}),` or
`,e(r.code,{children:`inside`}),`, Escape goes to the modal instead.`]}),`
`,e(r.li,{children:[`An active item has `,e(r.code,{children:`aria-current`}),`, as in Bootstrap's documentation, not `,e(r.code,{children:`aria-selected`}),`.`]}),`
`,e(r.li,{children:[e(r.code,{children:`onSelect`}),` is not called for an item with no `,e(r.code,{children:`eventKey`}),` or `,e(r.code,{children:`href`}),`. The menu still closes.`]}),`
`,e(r.li,{children:[e(r.code,{children:`focusFirstItemOnShow`}),` does not depend on `,e(r.code,{children:`autoClose`}),`. `,e(r.code,{children:`autoClose`}),` never stops the menu from opening.`]}),`
`,e(r.li,{children:[`A custom `,e(r.code,{children:`as`}),` for `,e(r.code,{children:`Dropdown.Menu`}),` does not receive `,e(r.code,{children:`show`}),`, `,e(r.code,{children:`close`}),` or `,e(r.code,{children:`align`}),`.`]}),`
`]}),`
`,e(r.h2,{id:`fade`,children:`Fade`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[`It works on its child's DOM element. A function child, `,e(r.code,{children:`{(fade) => <div class={fade.class} />}`}),`, also gives
server-rendered HTML the right classes.`]}),`
`,e(r.li,{children:`Other props are not passed to the child.`}),`
`]}),`
`,e(r.h2,{id:`forms`,children:`Forms`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`onChange`}),` is the browser's own event, which text fields send when they lose focus. Use `,e(r.code,{children:`onInput`}),` to follow typing.`]}),`
`,e(r.li,{children:[`A `,e(r.code,{children:`value`}),` is written back whenever another prop of the control changes. Update its signal on every `,e(r.code,{children:`onInput`}),`, or use
`,e(r.code,{children:`defaultValue`}),`.`]}),`
`,e(r.li,{children:[`HTML attributes have their HTML names: `,e(r.code,{children:`for`}),`, `,e(r.code,{children:`readonly`}),`, `,e(r.code,{children:`novalidate`}),`.`]}),`
`,e(r.li,{children:[e(r.code,{children:`Form.Check`}),` and `,e(r.code,{children:`FloatingLabel`}),` generate an `,e(r.code,{children:`id`}),` if you do not give one, so their labels always work.`]}),`
`,e(r.li,{children:[e(r.code,{children:`Form.Check`}),` with children always has the `,e(r.code,{children:`form-check`}),` class, even without a `,e(r.code,{children:`Form.Check.Label`}),`.`]}),`
`,e(r.li,{children:[e(r.code,{children:`Form.Label`}),` with `,e(r.code,{children:`column`}),` keeps its `,e(r.code,{children:`as`}),`.`]}),`
`]}),`
`,e(r.h2,{id:`layout`,children:`Layout`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[`Custom breakpoint props need a spread in TypeScript: `,e(r.code,{children:`<Col {...{tablet: 6}} />`}),`.`]}),`
`,e(r.li,{children:[`Breakpoint names from `,e(r.code,{children:`ThemeProvider`}),` are read once, when a component is created.`]}),`
`]}),`
`,e(r.h2,{id:`listgroup`,children:`ListGroup`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[`An `,e(r.code,{children:`action`}),` item is `,e(r.code,{children:`type="button"`}),`, so it does not submit a form.`]}),`
`]}),`
`,e(r.h2,{id:`modal`,children:`Modal`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`ref`}),` is the `,e(r.code,{children:`.modal`}),` element, not an object with a `,e(r.code,{children:`dialog`}),` property.`]}),`
`,e(r.li,{children:[e(r.code,{children:`manager`}),` is gone.`]}),`
`,e(r.li,{children:[`Only the Tab key is kept inside. Focus moved by a click or a script is left alone, so date pickers and other widgets
that attach to `,e(r.code,{children:`<body>`}),` work.`]}),`
`,e(r.li,{children:[`Escape is ignored if something else has already called `,e(r.code,{children:`preventDefault()`}),` on it.`]}),`
`,e(r.li,{children:[`Focus goes to an `,e(r.code,{children:`[autofocus]`}),` element if there is one, then to the first control.`]}),`
`]}),`
`,e(r.h2,{id:`navbar`,children:`Navbar`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`defaultExpanded`}),` is the uncontrolled version of `,e(r.code,{children:`expanded`}),`.`]}),`
`,e(r.li,{children:[`The toggle has `,e(r.code,{children:`aria-expanded`}),`.`]}),`
`]}),`
`,e(r.h2,{id:`nav-and-tabs`,children:`Nav and Tabs`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:`The Home and End keys work too.`}),`
`,e(r.li,{children:[e(r.code,{children:`Tabs`}),` generates an `,e(r.code,{children:`id`}),` if you do not give one.`]}),`
`]}),`
`,e(r.h2,{id:`offcanvas`,children:`Offcanvas`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[`With `,e(r.code,{children:`responsive`}),`, and in `,e(r.code,{children:`Navbar.Offcanvas`}),`, the content stays where it is written and is never recreated, as in
Bootstrap itself. `,e(r.code,{children:`container`}),` is not used then.`]}),`
`,e(r.li,{children:[`It uses Bootstrap's `,e(r.code,{children:`showing`}),` and `,e(r.code,{children:`hiding`}),` classes, not `,e(r.code,{children:`offcanvas-toggling`}),`.`]}),`
`,e(r.li,{children:[`With `,e(r.code,{children:`scroll`}),` it has no `,e(r.code,{children:`aria-modal`}),`, because the page behind it is still usable.`]}),`
`,e(r.li,{children:[e(r.code,{children:`ref`}),` is the element, and `,e(r.code,{children:`manager`}),` is gone.`]}),`
`]}),`
`,e(r.h2,{id:`overlay-overlaytrigger-tooltip-and-popover`,children:`Overlay, OverlayTrigger, Tooltip and Popover`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`popperConfig`}),` is `,e(r.code,{children:`floatingConfig`}),`: options for Floating UI's `,e(r.code,{children:`computePosition`}),`.`]}),`
`,e(r.li,{children:[`Custom overlays must be a function, `,e(r.code,{children:`{(props) => <div ref={props.ref} class={props.class} style={props.style} />}`}),`.
The `,e(r.code,{children:`popper`}),`, `,e(r.code,{children:`show`}),` and `,e(r.code,{children:`hasDoneInitialMeasure`}),` values are not passed.`]}),`
`,e(r.li,{children:`An overlay with no target stays invisible.`}),`
`,e(r.li,{children:[e(r.code,{children:`offset`}),` is a pair of numbers, not a function.`]}),`
`,e(r.li,{children:[`The child of `,e(r.code,{children:`OverlayTrigger`}),` needs no `,e(r.code,{children:`ref`}),` forwarding. A function child receives only `,e(r.code,{children:`ref`}),`, because events are
attached to the element.`]}),`
`,e(r.li,{children:[`Tooltips and popovers get an `,e(r.code,{children:`id`}),` if you do not give one, so the trigger always has `,e(r.code,{children:`aria-describedby`}),`.`]}),`
`,e(r.li,{children:[e(r.code,{children:`onToggle`}),` is not called when nothing would change.`]}),`
`,e(r.li,{children:[`With `,e(r.code,{children:`rootClose`}),`, Escape closes the overlay but not the modal it is in.`]}),`
`]}),`
`,e(r.h2,{id:`pagination`,children:`Pagination`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`linkClassName`}),` is `,e(r.code,{children:`linkClass`}),`.`]}),`
`,e(r.li,{children:[`Active and disabled items have no `,e(r.code,{children:`href`}),`, and `,e(r.code,{children:`onClick`}),` is not called for a disabled one.`]}),`
`]}),`
`,e(r.h2,{id:`toast`,children:`Toast`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[`A closed toast is removed even with `,e(r.code,{children:`animation={false}`}),`.`]}),`
`,e(r.li,{children:[e(r.code,{children:`transition`}),` is gone. Use `,e(r.code,{children:`animation`}),`.`]}),`
`]}),`
`,e(r.h2,{id:`togglebutton-and-togglebuttongroup`,children:`ToggleButton and ToggleButtonGroup`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`id`}),`, and a radio group's `,e(r.code,{children:`name`}),`, are generated if you do not give them.`]}),`
`,e(r.li,{children:[`A `,e(r.code,{children:`ToggleButton`}),` outside a group works without `,e(r.code,{children:`checked`}),`, like a normal checkbox.`]}),`
`]}),`
`,e(r.h2,{id:`themeprovider`,children:`ThemeProvider`}),`
`,e(r.ul,{children:[`
`,e(r.li,{children:[e(r.code,{children:`createBootstrapComponent`}),` is not provided.`]}),`
`]})]})}function r(t={}){let{wrapper:r}=t.components||{};return r?e(r,{...t,children:e(n,{...t})}):n(t)}function i(n){let i={code:`code`,p:`p`,...n.components};return e(t,{children:[e(i.p,{children:[`The components, their parts and their props have the names you know, and Bootstrap's documentation applies to both. In Solid, a component runs once and signals update the page, so pass `,e(i.code,{children:`show={show()}`}),` rather than `,e(i.code,{children:`show={show}`}),`. The rest of this page is the full list of deliberate differences.`]}),`
`,e(r,{components:{...n.components,h1:()=>null}})]})}function a(t={}){let{wrapper:n}=t.components||{};return n?e(n,{...t,children:e(i,{...t})}):i(t)}export{a as default};