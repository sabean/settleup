# Add an "exact amounts" split mode
Labels: feature, split-mode, parallel-safe

Let the user type exactly what each person owes, for example when a bill has separate items.

## Behaviour
- New file `src/splits/exact.js` (mode `exact`, label `Exact amounts`).
- `details` is a comma-separated list of amounts, one per participant, in the order of `expense.participants`, e.g. `10.50, 5, 4.50`. Parse each with `toCents()` from `src/core/money.js`.
- The amounts must add up to exactly `expense.amount`. If they do not, throw an `Error` that says by how much (for example `Amounts are 0.50 short of 20.00`).
- Throw if the count does not match the participants.
- Export `hint` and `example(participants, amount)`.

## Files
Add `src/splits/exact.js` and `tests/splits/exact.test.js` only.

## Done when
- `npm run verify` passes.
- Tests cover: an exact match, short, over, a wrong count, and a bad amount like `abc`.
