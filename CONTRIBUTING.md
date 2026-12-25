# Contributing

- `packages/bootstrap`: the library
- `www`: the documentation site. Pages are in `src/pages`, and their examples in `src/examples`

You need Node 22.12 or later.

```sh
npm install
npx playwright install
npm run dev
```

`npm run dev` starts the documentation site, which uses the library's source directly.

Before opening a pull request, run everything CI runs:

```sh
npm run check
```

To test in one browser only, set `BROWSERS` to `chromium`, `firefox` or `webkit` before `npm test`.

`CLAUDE.md` has the coding rules, which apply to people too.
