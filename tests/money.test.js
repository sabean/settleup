import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toCents, formatMoney, allocate } from '../src/core/money.js';

test('toCents parses decimals exactly', () => {
  assert.equal(toCents('12.34'), 1234);
  assert.equal(toCents('5'), 500);
  assert.equal(toCents('0.5'), 50);
  assert.equal(toCents(' 19.99 '), 1999);
  assert.equal(toCents('0.07'), 7);
});

test('toCents rejects bad input', () => {
  for (const bad of ['', 'abc', '-1', '1.234', '1,5', '1e3', '.5']) {
    assert.throws(() => toCents(bad), /Invalid amount/, bad);
  }
});

test('formatMoney', () => {
  assert.equal(formatMoney(1234), '$12.34');
  assert.equal(formatMoney(-500), '-$5.00');
  assert.equal(formatMoney(0), '$0.00');
});

test('allocate splits 100 three ways without losing a cent', () => {
  assert.deepEqual(allocate(100, [1, 1, 1]), [34, 33, 33]);
});

test('allocate follows the weights', () => {
  assert.deepEqual(allocate(1000, [50, 30, 20]), [500, 300, 200]);
  assert.deepEqual(allocate(10, [3, 1]), [8, 2]); // 7.5 and 2.5 -> the larger remainder wins, ties go first
  assert.deepEqual(allocate(0, [1, 2]), [0, 0]);
});

test('allocate rejects impossible input', () => {
  assert.throws(() => allocate(100, []));
  assert.throws(() => allocate(100, [0, 0]));
  assert.throws(() => allocate(100, [1, -1]));
  assert.throws(() => allocate(1.5, [1]));
});
