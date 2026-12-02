// A split mode is one file in src/splits/. It is discovered automatically (see docs/ARCHITECTURE.md).
import { allocate } from '../core/money.js';

export const mode = 'shares';
export const label = 'Split by shares';
export const hint = 'Shares per person, e.g. 2, 1, 1';

export function split(expense) {
  const shares = expense.details.split(',').map((value) => value.trim());
  if (shares.length !== expense.participants.length) {
    throw new Error(`Expected ${expense.participants.length} shares, got ${shares.length}`);
  }

  const weights = shares.map((value) => {
    if (!/^\d+$/.test(value) || Number(value) <= 0) {
      throw new Error(`Invalid share: "${value}" (must be a positive whole number)`);
    }
    return Number(value);
  });

  const parts = allocate(expense.amount, weights);
  return Object.fromEntries(expense.participants.map((name, i) => [name, parts[i]]));
}

export function example(participants, amount) {
  return participants.map(() => '1').join(', ');
}
