# solid-bootstrap for Solid 2: plan

Written 2026-12-25. API reference: react-bootstrap `3.0.0-beta.7` at commit `c2896bec`.

## Goal

A new, lean implementation of solid-bootstrap on Solid 2 and current browser features. The component API stays
as close to react-bootstrap v3 as Solid allows. It must work with the standard, unmodified Bootstrap 5 CSS, so
components render the markup that CSS expects. Matching react-bootstrap's source code is no longer a goal.

## Decisions

| #   | Decision                                                                                                   | Why                                                                                                                                                                          |
| --- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Rewrite, not migrate                                                                                       | `splitProps`/`mergeProps` appear in 91 files and both are gone. `createComputed`, `Context.Provider` and one-argument `createEffect` are gone too.                           |
| 2   | One package, `solid-bootstrap@2`                                                                           | `solid-bootstrap-core` and `solid-react-transition` (about 3,900 lines) are ports of React libraries. A few internal helpers replace them.                                   |
| 3   | Standard Bootstrap 5.3 CSS, with `bootstrap` `^5.3.0` as a peer dependency                                 | No CSS of our own and no style resets. Bootstrap 6 (alpha) renames components and changes markup, so it is a later major version.                                            |
| 4   | Modal and Offcanvas use Bootstrap 5's `<div>` markup, not `<dialog>`                                       | `<dialog>` needs style resets, and makes everything outside it inert, which breaks date pickers attached to `<body>`.                                                        |
| 5   | Tooltip, Popover and Dropdown use Bootstrap 5's markup and z-index scale, positioned by `@floating-ui/dom` | The `popover` attribute also needs style resets. CSS anchor positioning reached all major browsers only in January 2026, and arrows still need to know when placement flips. |
| 6   | Do not build on Kobalte                                                                                    | It supports Solid 2, but has a different API and DOM structure and 19 direct dependencies. Useful as a reference.                                                            |
| 7   | Retire `start`                                                                                             | `@solidjs/start@2.2.5` still requires Solid 1.9. For Solid 2, that role moved into `@solidjs/vite-plugin`. SSR and hydration tests replace the coverage `start` gave us.     |

Runtime dependencies: `@floating-ui/dom` only. Peers: `solid-js` and `@solidjs/web`
(`^2.0.0`), and `bootstrap` (`^5.3.0`).

### Other components inside modals

Date pickers and similar widgets must work inside a modal, including those that attach their popup to `<body>`.
A usual focus trap, which pulls back any focus that leaves the modal, breaks them. So:

- Only the Tab key is contained: it wraps at the first and last field, and cannot reach the page behind.
- Focus moved by a click or by a widget's own code is left alone.
- Escape is ignored if a widget has already handled it with `preventDefault()`.
- The modal sets `aria-modal` but does not put `aria-hidden` or `inert` on the rest of the page.

A widget's popup still needs a z-index above the modal's 1055, which is the widget's own setting.

## API differences from react-bootstrap v3

| react-bootstrap                                          | solid-bootstrap 2                                                                               |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `className`, `backdropClassName`, `dialogClassName`, ... | `class`, `backdropClass`, `dialogClass`, ... (as in v1). `class` also takes arrays and objects. |
| `popperConfig`                                           | `floatingConfig` (Bootstrap 6's name)                                                           |
| `transition={CustomTransition}`                          | `transition={true \| false}`. The `onEnter` to `onExited` callbacks stay.                       |
| `manager` on Modal and Offcanvas                         | Dropped; stacking is internal. `container` stays.                                               |
| `Collapse`/`Fade` clone their child                      | They work on the child's DOM element                                                            |
| `OverlayTrigger` child                                   | Element or render function, both supported                                                      |

Unchanged: `as`, `bsPrefix`, `variant`, `show`/`onHide`, `eventKey`, `defaultX`/`onX` pairs, and compound names
such as `Modal.Header`.

## Architecture

Internal helpers, each with its own tests:

- `createControllable`: controlled/uncontrolled state.
- `as` is rendered with Solid's `dynamic()`. Its `isStatic` shortcut is not used: it broke hydration for spread props.
- `createTransition`: mount, enter, exit, unmount, using `element.getAnimations()` instead of timeouts.
- `createModalLayer`: Tab containment, focus restore, scroll lock, Escape and stacking, for Modal and Offcanvas.
- `createFloating`: shared by Tooltip, Popover, Overlay and Dropdown.
- Selection and arrow keys live in `createNav` and are shared with ListGroup.
- `createBsComponent`: the many components that only add a class.

Rules:

- Defaults are `props.x ?? value`. In Solid 2, `merge(defaults, props)` lets an explicit `undefined` win.
- No reactive reads at the top of a component, and no `untrack` to silence a warning.
- State flows down through context. Children are not cloned.

## Tooling

- **Skills:** `solid-js` ships `solid-2.0`, `solid-2.0-cheatsheet` and `reactivity-diagnostics` in
  `node_modules/solid-js/skills`. A `CLAUDE.md` will require reading them there, so they match the installed version.
- **Lint:** `eslint-plugin-solid` with `configs/v2-strict`, plus `typescript-eslint`. The latter supports TypeScript
  below 6.1, so use TypeScript 6.0, not 7.
- **Runtime diagnostics:** Solid's dev build reports coded warnings. Tests fail on any of them.
- **Tests:** Vitest 5 in a real browser through Playwright, the stack react-bootstrap uses. Separate SSR and
  hydration projects.
- **Build:** `tsc` emits JSX source for the `solid` export condition, and Vite library mode emits the compiled fallback.
- **CI:** lint, types, tests and build on each pull request. The repo has none today.

## Phases

Each phase ends with lint, types and all tests passing.

1. **Foundation.** (Done on the `solid2` branch.) Put v1 on a `v1` branch. Remove `start` and the old packages from `main`. Set up tooling,
   `CLAUDE.md`, CI, the internal helpers and a minimal `www` for trying components.
   _Done when_ Button, Modal, Tabs and OverlayTrigger work end to end, including SSR, hydration and a date
   picker inside a modal.
2. **Simple components.** (Done on the `solid2` branch.) Layout, Card, Alert, Badge, Table, Pagination, Spinner, Progress, forms and similar,
   including `Ratio` and `ToggleButtonGroup`, which v1 lacks.
3. **Interactive components.** (Done on the `solid2` branch.) Collapse, Accordion, Navbar, Dropdown, Toast, Offcanvas and
   Carousel.
4. **Docs site.** (Done on the `solid2` branch.) New `www` on Vite, `@solidjs/router` 2 and MDX. Examples are real files, shown both live and as
   source. API tables are generated from the TypeScript types. Includes a v1 to v2 migration guide.
5. **Release.** Publish `2.0.0` directly, after trying the packed package in a new app. Version 1's documentation moves
   to `/v1/` on the same site. Its two helper packages are not deprecated, because version 1 still needs them.

react-bootstrap's test suite (about 700 cases) is the behaviour checklist for phases 1 to 3. Each case is ported or
listed as deliberately different.

## What the spike checked

A throwaway Solid 2.0.6 project, run in Chrome 159:

| Check                                                                   | Result                                                                                          |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `.modal` and `.modal-backdrop` markup with unmodified Bootstrap 5.3 CSS | Works, including fades                                                                          |
| flatpickr (popup on `<body>`) in a modal                                | Opens above the modal; picking a day and focusing the year field work, and the modal stays open |
| The same with a usual focus trap                                        | Fails: the year field cannot keep focus                                                         |
| Native `<input type="date">` in a modal                                 | Accepts a value                                                                                 |
| Tab and Shift+Tab wrap; Escape closes; focus returns to the opener      | Work                                                                                            |
| Native `<dialog>`                                                       | Rejected: needs style resets, and elements outside it cannot be clicked                         |
| `as`, `ref`, `class` arrays, controlled state                           | Work                                                                                            |
| `Tabs` reading `Tab` children, including a dynamic list                 | Works                                                                                           |
| SSR to HTML                                                             | Works                                                                                           |
| ESLint `v2-strict`                                                      | Clean on the spike, and caught planted Solid 1 mistakes                                         |
| MDX                                                                     | Works with a 5-line shim; `solid-mdx` supports only Solid 1                                     |
| `tsc` library output                                                    | Emits JSX and types                                                                             |

## What phases 1 to 3 checked

All in current Chromium, Firefox and WebKit, on Windows:

- Button, Modal, Tabs and OverlayTrigger work, and a server-rendered page with all of them hydrates.
- In a modal: flatpickr, a native date input, tooltips and popovers work. Escape closes an open picker or popover first.
- Nested modals close one at a time.
- Every layout, content and form component renders the classes Bootstrap expects, and works in the hydrated page.
- Labels work with generated ids, and controlled toggle buttons stay correct when the parent refuses a change.

- A dropdown in a modal opens above it, works by mouse and keyboard, and Escape closes the menu before the modal. A
  modal opened from a menu returns focus to the menu's toggle.
- An Offcanvas with `responsive` keeps its content when the window crosses the breakpoint.

Not checked yet: other date pickers, right-to-left layout beyond class
names, real Safari on macOS and iOS, screen readers, and the CI workflow, which has not run.

## Risks

- **react-bootstrap v3 is a beta.** Pin the commit above and review its changes before release.
- **`@solidjs/testing-library` for Solid 2 is a release candidate.** The spike used `render` and `flush` directly,
  which is enough if it slips.
- **Browser support.** The minimums in the README come from MDN's data for the features used. Only current versions are
  tested.
