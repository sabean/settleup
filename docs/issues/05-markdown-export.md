# Add a Markdown summary export
Labels: feature, export, parallel-safe

Let users download a summary they can paste into a chat or a README.

## Behaviour
- New file `src/exports/markdown.js` (`id: 'markdown'`, `label: 'Markdown'`, `extension: 'md'`, `mime: 'text/markdown'`).
- `render(...)` returns a document with a `# Settle up` heading, an `## Expenses` table, a `## Balances` table and a `## Payments` list ("- Dev pays Ana $201.86"). Use the `formatMoney` passed in.
- If there are no payments, print `Everyone is settled.`
- Escape `|` in descriptions so tables do not break.

## Files
Add `src/exports/markdown.js` and `tests/exports/markdown.test.js` only.

## Done when
- `npm run verify` passes.
- Tests cover: a normal case, a description containing `|`, and the settled case.
