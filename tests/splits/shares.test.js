import { test } from 'node:test';
import assert from 'node:assert/strict';
import { split } from '../../src/splits/shares.js';

function expense(amount, participants, details) {
  return { amount, participants, details };
}

test('splits by shares in participant order', () => {
  assert.deepEqual(split(expense(1000, ['Ana', 'Ben', 'Chloe'], '2, 1, 1')), {
    Ana: 500,
    Ben: 250,
    Chloe: 250,
  });
});

test('allocates odd cents exactly', () => {
  assert.deepEqual(split(expense(100, ['Ana', 'Ben', 'Chloe'], '2, 1, 1')), {
    Ana: 50,
    Ben: 25,
    Chloe: 25,
  });
  assert.deepEqual(split(expense(5, ['Ana', 'Ben', 'Chloe'], '1, 1, 1')), {
    Ana: 2,
    Ben: 2,
    Chloe: 1,
  });
});

test('rejects zero and negative shares', () => {
  assert.throws(() => split(expense(100, ['Ana', 'Ben'], '0, 1')), /Invalid share/);
  assert.throws(() => split(expense(100, ['Ana', 'Ben'], '-1, 2')), /Invalid share/);
});

test('rejects a share count that differs from participant count', () => {
  assert.throws(() => split(expense(100, ['Ana', 'Ben'], '1')), /Expected 2 shares, got 1/);
});
