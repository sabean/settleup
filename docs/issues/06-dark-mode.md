# Add a dark mode toggle
Labels: feature, ui, parallel-safe

## Behaviour
- New file `src/plugins/theme.js` (`id: 'theme'`). Its `init(app)` mounts a small "Dark mode" toggle button using `app.mount(el)`.
- Dark colours come from the CSS variables already defined in `src/style.css` (`--bg`, `--card`, `--text`, `--muted`, `--line`, `--accent`). The plugin injects a `<style>` element that overrides them when `document.documentElement.dataset.theme === 'dark'`; do not edit `style.css`.
- The first visit follows `prefers-color-scheme`. The choice is saved in `localStorage` under `settleup-theme` and restored on load.
- Put the pure logic (choose the theme from the saved value and the system preference) in an exported function `pickTheme(saved, systemPrefersDark)` and unit test it. The DOM part does not need tests.

## Files
Add `src/plugins/theme.js` and `tests/plugins/theme.test.js` only.

## Done when
- `npm run verify` passes.
- After merge, the live site has a working toggle (check it in the browser).
