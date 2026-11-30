# Rules for coding agents

Read this before changing anything.

## The one command
`npm run verify` must pass before you open a pull request. It runs every test and the build. If it fails, fix it; do not edit or delete a test to make it pass (unless the issue says the behaviour changes).

## Keep changes small and separate
- Do exactly what the issue asks. **Add the files it names; do not edit other files** unless the issue says so. Other agents are working on other issues at the same time, so touching shared files causes conflicts.
- A new split, export or plugin is one new file in `src/splits/`, `src/exports/` or `src/plugins/` plus one new test file in `tests/` that mirrors it. Do not edit `app.js`, `manifest.js`, `build.mjs` or `contract.test.js` for these.
- If the issue is unclear, **ask** instead of guessing.

## Code rules
- Plain JavaScript (ES modules), **no dependencies**, no build tools, no TypeScript. Node 20 or newer.
- Money is **integer cents**. Never use floating point for amounts; use `allocate()` and `toCents()` from `src/core/money.js`.
- Files in `src/splits/`, `src/exports/` and `src/plugins/` are imported by Node tests, so they must not touch `document` or `window` at the top level. Put the logic in exported pure functions and use the DOM only inside `init()`.
- A module's `mode` (splits) or `id` (exports, plugins) must equal its file name without `.js`.
- Throw `Error` with a clear message for bad input; never return wrong numbers silently.
- Tests use Node's built-in runner: `import { test } from 'node:test'` and `node:assert/strict`.

## Pull requests
- Title: what changed, in a sentence. Body: what you did, how you checked it (`npm run verify` output), and anything you could not check.
- Branch name is chosen for you. Do not push to `main`.
