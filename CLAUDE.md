# solid-bootstrap

Bootstrap 5 components for Solid 2, with an API close to react-bootstrap v3. `SOLID2-PLAN.md` has the decisions
and phases. Version 1 (Solid 1) is on the `v1` branch.

## Before writing Solid code

Solid 2 is not Solid 1 or React. Read these first, from `node_modules`, so they match the installed version:

- `node_modules/solid-js/skills/solid-2.0/SKILL.md`
- `node_modules/solid-js/skills/solid-2.0-cheatsheet/SKILL.md`
- `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md`, when a `[CODE]` warning appears

## Commands

- `npm run check`: lint, types, build and all tests. Run it before calling work done.
- `npm test`: tests in Chromium, Firefox and WebKit, plus SSR and hydration, and opens every page of the site. Set `BROWSERS=chromium` for one browser.
  Needs `npx playwright install` once.
- `npm run dev`: the documentation site in `www`, using the library's source.

## Rules

- Render the markup Bootstrap 5.3's CSS expects. No CSS of our own, no style resets, no `<dialog>` or `popover`.
- Never pull focus back into a modal unless the Tab key moved it out. Date pickers attached to `<body>` depend on it.
- Prop defaults are `props.x ?? value`. In `merge`, an explicit `undefined` wins.
- Read a JSX prop such as `title` or `children` once, through `children()`. Each read creates new elements.
- Effects read everything in the compute function. If a value should not cause a re-run, use `createLatest`.
- An effect must not write a signal it reads, directly or through another effect. For a transition, write the next phase in
  `onFlush`, as `createTransition` does.
- Render `as` with `dynamic(() => props.as ?? "div")`, without its `static` option: that breaks hydration for spread
  props.
- Do not write conditional spreads, `{...(test() ? a : b)}`, on an element that has children: elements among them fail
  to hydrate. Set each attribute conditionally instead.
- Components that only choose classes use `createStyledComponent`. Parents pass state to children through context.
- Effects' compute functions and memos also run on the server. Do not touch DOM globals in them.
- Tests fail on any console warning. Fix the cause; do not add `untrack` or silence it.
- New components need a browser test, and a place in `test/hydration/app/App.tsx` if they have ids or render
  conditionally.
- The site's API tables come from the types and their doc comments. A new component also needs a page in
  `www/src/pages`, listed in `www/src/pages.ts`. Examples are files in `www/src/examples`, shown with
  `<Example name="modal/Basic" />`.
- react-bootstrap's tests are the behaviour checklist. List deliberate differences in `packages/bootstrap/DIFFERENCES.md`.
