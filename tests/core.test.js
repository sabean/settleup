import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settle } from '../src/core/settle.js';
import { balances } from '../src/core/ledger.js';
import { compute } from '../src/model.js';
import { split as equal } from '../src/splits/equal.js';
import { demoState } from '../src/demo.js';

const byMode = { equal };

test('settle clears every balance', () => {
  const net = { a: 700, b: -300, c: -400 };
  const t = settle(net);
  assert.deepEqual(t, [
    { from: 'c', to: 'a', amount: 400 },
    { from: 'b', to: 'a', amount: 300 },
  ]);
});

test('settle with nothing owed returns no payments', () => {
  assert.deepEqual(settle({ a: 0, b: 0 }), []);
});

test('settle refuses balances that do not add up', () => {
  assert.throws(() => settle({ a: 100, b: -50 }), /zero/);
});

test('ledger: payer is credited, everyone is debited their share', () => {
  const e = { id: 1, paidBy: 'a', amount: 300, participants: ['a', 'b', 'c'], split: 'equal', details: '' };
  assert.deepEqual(balances([e], byMode), { a: 200, b: -100, c: -100 });
});

test('ledger: unknown split mode is an error', () => {
  const e = { id: 1, paidBy: 'a', amount: 300, participants: ['a'], split: 'nope', details: '' };
  assert.throws(() => balances([e], byMode), /Unknown split mode/);
});

test('ledger: a split that loses cents is caught', () => {
  const e = { id: 1, paidBy: 'a', amount: 300, participants: ['a', 'b'], split: 'bad', details: '' };
  assert.throws(() => balances([e], { bad: () => ({ a: 100, b: 100 }) }), /produced 200 cents/);
});

test('model: the demo data settles to exact, known numbers', () => {
  const r = compute(demoState, byMode);
  // Cabin 480.00 and Groceries 127.50 shared by four (the odd cents go to Ana and Ben);
  // Ski pass 99.99 shared by Chloe and Dev (Chloe takes the odd cent).
  assert.deepEqual(r.balances, { Ana: 32812, Ben: -2438, Chloe: -10188, Dev: -20186 });
  assert.deepEqual(r.transfers, [
    { from: 'Dev', to: 'Ana', amount: 20186 },
    { from: 'Chloe', to: 'Ana', amount: 10188 },
    { from: 'Ben', to: 'Ana', amount: 2438 },
  ]);
});

test('model: invalid expenses are rejected with readable, aggregated errors', () => {
  const cabin = { id: 1, description: 'Cabin', paidBy: 'Zed', amount: 100, participants: ['a'], split: 'equal', details: '' };
  const dinner = { id: 2, description: 'Dinner', paidBy: 'a', amount: 100, participants: ['nobody'], split: 'equal', details: '' };
  assert.throws(
    () => compute({ people: ['a', 'b'], expenses: [cabin, dinner] }, byMode),
    (error) => {
      assert.match(error.message, /Cabin: paid by "Zed" is not in the group/);
      assert.match(error.message, /Dinner: participant "nobody" is not in the group/);
      return true;
    },
  );
});

test('model: removing a person with an existing expense is rejected', () => {
  const expense = { id: 1, description: 'Cabin', paidBy: 'a', amount: 100, participants: ['a', 'b'], split: 'equal', details: '' };
  assert.throws(
    () => compute({ people: ['a'], expenses: [expense] }, byMode),
    /Cabin: participant "b" is not in the group/,
  );
});

test('model: valid expenses remain unchanged', () => {
  const expense = { id: 1, description: 'Dinner', paidBy: 'a', amount: 100, participants: ['a', 'b'], split: 'equal', details: '' };
  const result = compute({ people: ['a', 'b'], expenses: [expense] }, byMode);
  assert.deepEqual(result.expenses, [expense]);
  assert.deepEqual(expense.participants, ['a', 'b']);
});

test('model: an expense with no participants is shared by everyone', () => {
  const r = compute(
    { people: ['a', 'b'], expenses: [{ id: 1, description: 'Shared expense', paidBy: 'a', amount: 100, participants: [], split: 'equal', details: '' }] },
    byMode,
  );
  assert.deepEqual(r.balances, { a: 50, b: -50 });
});
