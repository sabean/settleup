# Add a "shares" split mode
Labels: feature, split-mode, parallel-safe

Split by shares, for example one person takes 2 shares (a double room) and the others 1 each.

## Behaviour
- New file `src/splits/shares.js` (mode `shares`, label `Split by shares`).
- `details` is a comma-separated list of positive whole numbers, one per participant, in the order of `expense.participants`, e.g. `2, 1, 1`.
- Throw a clear `Error` if the count does not match the participants, or a value is not a positive whole number.
- Use `allocate()` from `src/core/money.js` so the shares add up to exactly `expense.amount`.
- Export `hint` and `example(participants, amount)` (see `src/splits/equal.js` and the contract test).

## Files
Add `src/splits/shares.js` and `tests/splits/shares.test.js` only.

## Done when
- `npm run verify` passes.
- Tests cover: `2, 1, 1` on 1000 cents, odd cents, a zero or negative share, a wrong count.
