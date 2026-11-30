// An export format is one file in src/exports/. It is discovered automatically.
// render() receives { expenses, balances, transfers, formatMoney } and returns a string.

export const id = 'json';
export const label = 'JSON';
export const extension = 'json';
export const mime = 'application/json';

export function render({ expenses, balances, transfers }) {
  return JSON.stringify({ expenses, balances, transfers }, null, 2);
}
