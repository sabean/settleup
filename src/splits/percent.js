// A split mode is one file in src/splits/. It is discovered automatically (see docs/ARCHITECTURE.md).
import { allocate } from '../core/money.js';

export const mode = 'percent';
export const label = 'Split by percentage';
export const hint = 'Percent per person, e.g. 50, 30, 20';

export function split(expense) {
  const percentages = expense.details.split(',').map((value) => value.trim());
  if (percentages.length !== expense.participants.length) {
    throw new Error(`Expected ${expense.participants.length} percentages, got ${percentages.length}`);
  }

  const weights = percentages.map((value) => {
    if (value === '' || !/^\d+(?:\.\d+)?$/.test(value)) {
      throw new Error(`Invalid percentage: "${value}"`);
    }
    return Number(value);
  });
  if (weights.reduce((sum, value) => sum + value, 0) !== 100) {
    throw new Error('Percentages must add up to 100');
  }

  const parts = allocate(expense.amount, weights);
  return Object.fromEntries(expense.participants.map((name, i) => [name, parts[i]]));
}

export function example(participants, amount) {
  if (participants.length === 0) return '';
  const base = Math.floor(100 / participants.length);
  const remainder = 100 - base * participants.length;
  return participants.map((_, i) => String(base + (i < remainder ? 1 : 0))).join(', ');
}
