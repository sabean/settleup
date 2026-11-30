# Add a shareable link
Labels: feature, ui, parallel-safe

Let users send the current people and expenses to a friend as a link.

## Behaviour
- New file `src/plugins/share.js` (`id: 'share'`). `init(app)` mounts a "Copy link" button via `app.mount(el)`.
- The link is the page URL plus a `#` hash containing the state (`app.getState()`) as base64url-encoded JSON.
- On load, if the hash holds valid state, restore it with `app.setState()`. An invalid or tampered hash must be ignored without errors.
- Put the pure functions in this file as exports and unit test them: `encodeState(state)` and `decodeState(hash)` (returns `null` when invalid; validates that `people` is an array of strings and `expenses` an array of objects with numeric `amount`).

## Files
Add `src/plugins/share.js` and `tests/plugins/share.test.js` only.

## Done when
- `npm run verify` passes.
- Tests cover: a round trip, garbage input, a hash with the wrong shape, and non-ASCII names (e.g. `Zoë`).
