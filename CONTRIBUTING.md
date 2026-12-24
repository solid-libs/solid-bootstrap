# Contributing

- `packages/bootstrap`: the library
- `www`: a playground for trying components by hand

You need Node 22.12 or later.

```sh
npm install
npx playwright install
npm run dev
```

`npm run dev` starts the playground, which uses the library's source directly.

Before opening a pull request, run everything CI runs:

```sh
npm run check
```

To test in one browser only, set `BROWSERS` to `chromium`, `firefox` or `webkit` before `npm test`.

`CLAUDE.md` has the coding rules, which apply to people too.
