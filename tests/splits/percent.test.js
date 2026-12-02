import { test } from 'node:test';
import assert from 'node:assert/strict';
import { split } from '../../src/splits/percent.js';

function expense(amount, participants, details) {
  return { amount, participants, details };
}

test('splits a normal percentage allocation in participant order', () => {
  assert.deepEqual(split(expense(10000, ['Ana', 'Ben', 'Chloe'], '50, 30, 20')), {
    Ana: 5000,
    Ben: 3000,
    Chloe: 2000,
  });
});

test('allocates odd cents exactly for decimal percentages', () => {
  assert.deepEqual(split(expense(100, ['Ana', 'Ben', 'Chloe'], '33.3, 33.3, 33.4')), {
    Ana: 33,
    Ben: 33,
    Chloe: 34,
  });
});

test('rejects percentages that do not total 100', () => {
  assert.throws(() => split(expense(100, ['Ana', 'Ben'], '60, 30')), /add up to 100/);
});

test('rejects a percentage count that differs from participant count', () => {
  assert.throws(() => split(expense(100, ['Ana', 'Ben'], '100')), /Expected 2 percentages, got 1/);
});

test('accepts decimal percentages', () => {
  assert.deepEqual(split(expense(1000, ['Ana', 'Ben'], '12.5, 87.5')), {
    Ana: 125,
    Ben: 875,
  });
});
