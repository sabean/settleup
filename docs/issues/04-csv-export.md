# Add a CSV export
Labels: feature, export, parallel-safe

Let users download the result as a spreadsheet-friendly CSV.

## Behaviour
- New file `src/exports/csv.js` (`id: 'csv'`, `label: 'CSV'`, `extension: 'csv'`, `mime: 'text/csv'`).
- `render({ expenses, balances, transfers, formatMoney })` returns one CSV with three sections separated by a blank line:
  1. `Description,Paid by,Amount,Split,Shared by` with one row per expense (amount as a plain decimal such as `12.34`, not `$12.34`)
  2. `Person,Balance` one row per person
  3. `From,To,Amount` one row per payment
- Values containing commas, quotes or newlines must be quoted, with quotes doubled (RFC 4180). Descriptions like `Dinner, "nice"` must survive.
- Use `\r\n` line endings.

## Files
Add `src/exports/csv.js` and `tests/exports/csv.test.js` only. The download button appears on its own.

## Done when
- `npm run verify` passes.
- Tests cover: quoting, an empty list of expenses, negative balances.
