import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateExpense } from '../src/core/validate.js';

const people = ['Ana', 'Ben'];
const expense = {
  description: 'Dinner',
  paidBy: 'Ana',
  amount: 1000,
  participants: ['Ana', 'Ben'],
};

 test('validation rejects a blank description', () => {
  assert.match(validateExpense({ ...expense, description: '  ' }, people).join('; '), /description.*blank/);
});

test('validation rejects non-positive and non-integer amounts', () => {
  for (const amount of [0, -1, 1.5]) {
    assert.match(validateExpense({ ...expense, amount }, people).join('; '), /amount.*positive integer/);
  }
});

test('validation rejects an unknown payer', () => {
  assert.match(validateExpense({ ...expense, paidBy: 'Zed' }, people).join('; '), /paid by "Zed".*not in the group/);
});

test('validation rejects an unknown participant', () => {
  assert.match(validateExpense({ ...expense, participants: ['Ana', 'Zed'] }, people).join('; '), /participant "Zed".*not in the group/);
});

test('validation rejects duplicate participants', () => {
  assert.match(validateExpense({ ...expense, participants: ['Ana', 'Ana'] }, people).join('; '), /participant "Ana".*more than once/);
});

test('validation accepts a valid expense', () => {
  assert.deepEqual(validateExpense(expense, people), []);
});
