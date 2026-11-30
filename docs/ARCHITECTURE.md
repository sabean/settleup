# Architecture

## The idea
Everything that varies is a small module in a folder, found automatically. The core never changes when a feature is added.

```
src/
  core/        money.js (cents, allocate), ledger.js (balances), settle.js (who pays whom)
  model.js     compute(state, splits) -> { expenses, balances, transfers }
  splits/      one file per way to split an expense
  exports/     one file per download format
  plugins/     one file per UI add-on
  app.js       the page: forms, lists, wiring. Thin; the logic is in model.js
  index.html, style.css
scripts/
  discover.mjs   lists the modules in a folder (used by the build and the tests)
  build.mjs      src/ -> dist/ plus manifest.js and build-info.json
  serve.mjs      build, then serve dist/ locally
  publish-issues.mjs   creates the GitHub issues from docs/issues
tests/            unit tests, plus contract.test.js which checks every module it finds
```

## Contracts

**Split mode** (`src/splits/<mode>.js`)
```js
export const mode = 'percent';            // equals the file name
export const label = 'Split by percentage';
export const hint = 'e.g. 50, 30, 20';    // shown in the details box; null if no details are needed
export function split(expense) { /* -> { name: cents }, adds up to expense.amount */ }
export function example(participants, amount) { /* valid details; required when hint !== null */ }
```
`expense = { id, description, paidBy, amount (cents), participants: [names], split: mode, details: 'text' }`

**Export** (`src/exports/<id>.js`): `id, label, extension, mime, render({ expenses, balances, transfers, formatMoney }) -> string`

**Plugin** (`src/plugins/<id>.js`): `id, label, init(app)` where `app = { mount(el), onChange(cb), getState(), setState(s), formatMoney, buildInfo }`

## Why the build generates `manifest.js`
A browser cannot list a folder. `scripts/build.mjs` scans the three folders and writes static `import` lines, so adding a file adds it to the page with no edit to shared code. That is also what makes parallel work conflict-free.

## Correctness
- Money is integer cents; `allocate()` uses the largest-remainder method so shares always add up exactly.
- `ledger.js` rejects any split whose shares do not add up to the expense amount.
- `contract.test.js` runs every split with 300 seeded random expenses and checks: shares add up, one share per person, whole cents, deterministic, input not modified, balances net to zero.

## Deploying
`.github/workflows/ci.yml` runs on pull requests. `.github/workflows/pages.yml` runs on `main`: test, build, deploy to GitHub Pages, then `verify-live` compares the commit reported by the live `build-info.json` with the commit that was merged.
