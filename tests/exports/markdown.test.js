import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as markdown from '../../src/exports/markdown.js';

const formatMoney = (cents) => `$${(cents / 100).toFixed(2)}`;

const expenses = [{
  id: 1,
  description: 'Dinner',
  paidBy: 'Ana',
  amount: 1001,
  participants: ['Ana', 'Dev'],
}];
const balances = { Ana: 501, Dev: -501 };

 test('renders expense, balance, and payment sections with formatted amounts', () => {
  assert.equal(markdown.id, 'markdown');
  assert.equal(markdown.label, 'Markdown');
  assert.equal(markdown.extension, 'md');
  assert.equal(markdown.mime, 'text/markdown');
  const result = markdown.render({
    expenses,
    balances,
    transfers: [{ from: 'Dev', to: 'Ana', amount: 501 }],
    formatMoney,
  });

  assert.match(result, /^# Settle up/m);
  assert.match(result, /## Expenses[\s\S]*\| Dinner \| Ana \| \$10\.01 \| Ana, Dev \|/);
  assert.match(result, /## Balances[\s\S]*\| Ana \| \$5\.01 \|[\s\S]*\| Dev \| \$-5\.01 \|/);
  assert.match(result, /## Payments[\s\S]*- Dev pays Ana \$5\.01/);
});

test('escapes pipes in expense descriptions', () => {
  const result = markdown.render({
    expenses: [{ ...expenses[0], description: 'Dinner | drinks' }],
    balances,
    transfers: [],
    formatMoney,
  });

  assert.match(result, /\| Dinner \\\| drinks \|/);
});

test('reports when everyone is settled', () => {
  const result = markdown.render({ expenses: [], balances: { Ana: 0 }, transfers: [], formatMoney });
  assert.match(result, /Everyone is settled\./);
});
