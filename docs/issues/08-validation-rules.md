# Add expense validation rules
Labels: feature, core, foundation

The first half of a pair: write the rules. **Issue 09 wires them in; it depends on this one.**

## Behaviour
- New file `src/core/validate.js` exporting `validateExpense(expense, people)` which returns an array of human-readable error strings (empty = valid). It must **not throw**.
- Rules: description is not blank; amount is a positive integer; `paidBy` is one of `people`; every participant is one of `people`; no participant is listed twice.
- Do not call it from anywhere yet.

## Files
Add `src/core/validate.js` and `tests/validate.test.js` only.

## Done when
- `npm run verify` passes.
- One test per rule, plus a valid expense returning `[]`.
