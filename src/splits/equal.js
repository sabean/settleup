// A split mode is one file in src/splits/. It is discovered automatically (see docs/ARCHITECTURE.md).
import { allocate } from '../core/money.js';

export const mode = 'equal';
export const label = 'Split equally';
export const hint = null; // text shown in the "details" box; null = this mode needs no details

export function split(expense) {
  const parts = allocate(expense.amount, expense.participants.map(() => 1));
  return Object.fromEntries(expense.participants.map((name, i) => [name, parts[i]]));
}
