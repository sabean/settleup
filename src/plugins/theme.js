// A UI plugin is one file in src/plugins/. It is discovered automatically.
// init(app) runs once. app = { mount(el), onChange(cb), getState(), setState(s), formatMoney, buildInfo }

export const id = 'theme';
export const label = 'Theme';

export function pickTheme(saved, systemPrefersDark) {
  if (saved === 'dark' || saved === 'light') return saved;
  return systemPrefersDark ? 'dark' : 'light';
}

export function init(app) {
  const key = 'settleup-theme';
  const root = document.documentElement;
  const theme = pickTheme(
    localStorage.getItem(key),
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  );
  root.dataset.theme = theme;

  const style = document.createElement('style');
  style.textContent = `
    :root[data-theme="dark"] {
      --bg: #161b22;
      --card: #212833;
      --text: #e6edf3;
      --muted: #9ba7b4;
      --line: #384454;
      --accent: #8b83ff;
    }
  `;
  document.head.append(style);

  const button = document.createElement('button');
  button.className = 'ghost small';
  button.type = 'button';
  button.textContent = 'Dark mode';
  button.setAttribute('aria-pressed', String(theme === 'dark'));
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem(key, next);
    button.setAttribute('aria-pressed', String(next === 'dark'));
  });
  app.mount(button);
}
