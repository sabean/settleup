// A UI plugin is one file in src/plugins/. It is discovered automatically.
// init(app) runs once. app = { mount(el), onChange(cb), getState(), setState(s), formatMoney, buildInfo }

export const id = 'share';
export const label = 'Share';

export function encodeState(state) {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const base64url = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `#${base64url}`;
}

export function decodeState(hash) {
  try {
    const encoded = String(hash).replace(/^#/, '');
    if (!encoded || !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (encoded.length % 4)) % 4);
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const state = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (
      !state ||
      typeof state !== 'object' ||
      !Array.isArray(state.people) ||
      !state.people.every((person) => typeof person === 'string') ||
      !Array.isArray(state.expenses) ||
      !state.expenses.every((expense) =>
        expense !== null && typeof expense === 'object' && !Array.isArray(expense) && typeof expense.amount === 'number'
      )
    ) return null;
    return state;
  } catch {
    return null;
  }
}

export function init(app) {
  const restored = decodeState(window.location.hash);
  if (restored) {
    try {
      app.setState(restored);
    } catch {
      // Ignore invalid or no-longer-compatible shared state.
    }
  }

  const button = document.createElement('button');
  button.className = 'ghost small';
  button.type = 'button';
  button.textContent = 'Copy link';
  button.addEventListener('click', async () => {
    const url = new URL(window.location.href);
    url.hash = encodeState(app.getState()).slice(1);
    await navigator.clipboard.writeText(url.href);
  });
  app.mount(button);
}
