// A split mode is one file in src/splits/. It is discovered automatically (see docs/ARCHITECTURE.md).
import { toCents } from '../core/money.js';

export const mode = 'exact';
export const label = 'Exact amounts';
export const hint = 'Amount per person, e.g. 10.50, 5, 4.50';

function money(cents) {
  return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
}

export function split(expense) {
  const amounts = expense.details.split(',').map((value) => toCents(value.trim()));
  if (amounts.length !== expense.participants.length) {
    throw new Error(`Expected ${expense.participants.length} amounts, got ${amounts.length}`);
  }

  const total = amounts.reduce((sum, amount) => sum + amount, 0);
  if (total !== expense.amount) {
    const difference = Math.abs(expense.amount - total);
    const direction = total < expense.amount ? 'short of' : 'over';
    throw new Error(`Amounts are ${money(difference)} ${direction} ${money(expense.amount)}`);
  }

  return Object.fromEntries(expense.participants.map((name, i) => [name, amounts[i]]));
}

export function example(participants, amount) {
  if (participants.length === 0) return '';
  const base = Math.floor(amount / participants.length);
  const remainder = amount - base * participants.length;
  return participants.map((_, i) => ((base + (i < remainder ? 1 : 0)) / 100).toFixed(2)).join(', ');
}
