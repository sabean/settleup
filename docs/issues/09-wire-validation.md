# Use the validation rules and show errors in the page
Labels: feature, core, depends-on-08

**Depends on issue 08** (`src/core/validate.js`). Do not start until it is merged.

## Behaviour
- `src/model.js` calls `validateExpense` for every expense and, if any rule fails, throws one `Error` listing the problems (`Cabin: paid by "Zed" is not in the group`).
- The page already shows thrown errors in the red box (`#error`). Check this works end to end for: removing a person who still has expenses, and a participant name that does not exist.
- When adding an expense in the form, the message appears next to the form and the expense is not added (the form already rejects expenses that fail `compute`).

## Files
Edit `src/model.js`; add tests to `tests/core.test.js`.

## Done when
- `npm run verify` passes.
- Tests prove invalid expenses are rejected with a readable message and valid ones are unchanged (the demo test must still pass).
