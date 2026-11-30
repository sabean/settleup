# Add a "percentages" split mode
Labels: feature, split-mode, parallel-safe

Let an expense be split by percentages, e.g. a 50 / 30 / 20 split.

## Behaviour
- New file `src/splits/percent.js` (mode `percent`, label `Split by percentage`).
- `details` is a comma-separated list of percentages, one per participant, **in the order of `expense.participants`**, e.g. `50, 30, 20`.
- The percentages must add up to exactly 100 (allow decimals such as `33.5`). Otherwise throw an `Error` with a clear message.
- The number of percentages must equal the number of participants, otherwise throw.
- Shares must add up to exactly `expense.amount` cents. Use `allocate()` from `src/core/money.js`; do not use floating point maths on money.
- Export `hint` (for example `"Percent per person, e.g. 50, 30, 20"`) and `example(participants, amount)` returning valid details for any list of participants (used by the contract test).

## Files
Add `src/splits/percent.js` and `tests/splits/percent.test.js`. **Do not edit any other file**: the split is discovered automatically.

## Done when
- `npm run verify` passes.
- Tests cover: a normal split, odd cents (100 cents at 33.3 / 33.3 / 33.4), a wrong total, a wrong count, and decimals.
