import { test } from 'node:test';
import assert from 'node:assert/strict';
import { split } from '../../src/splits/exact.js';

function expense(amount, participants, details) {
  return { amount, participants, details };
}

test('uses exact amounts in participant order', () => {
  assert.deepEqual(split(expense(2000, ['Ana', 'Ben', 'Chloe'], '10.50, 5, 4.50')), {
    Ana: 1050,
    Ben: 500,
    Chloe: 450,
  });
});

test('reports by how much amounts are short', () => {
  assert.throws(() => split(expense(2000, ['Ana', 'Ben'], '10, 9.50')), /0\.50 short of 20\.00/);
});

test('reports by how much amounts are over', () => {
  assert.throws(() => split(expense(2000, ['Ana', 'Ben'], '10, 10.50')), /0\.50 over 20\.00/);
});

test('rejects an amount count that differs from participant count', () => {
  assert.throws(() => split(expense(2000, ['Ana', 'Ben'], '20')), /Expected 2 amounts, got 1/);
});

test('rejects an invalid amount', () => {
  assert.throws(() => split(expense(2000, ['Ana', 'Ben'], 'abc, 20')), /Invalid amount/);
});
