import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extension, id, label, mime, render } from '../../src/exports/csv.js';

test('CSV metadata matches the export contract', () => {
  assert.equal(id, 'csv');
  assert.equal(label, 'CSV');
  assert.equal(extension, 'csv');
  assert.equal(mime, 'text/csv');
});

test('quotes CSV values and uses plain decimal amounts with CRLF sections', () => {
  const csv = render({
    expenses: [{
      description: 'Dinner, "nice"\nwith friends',
      paidBy: 'Ana, Jr.',
      amount: 1234,
      split: 'equal',
      participants: ['Ana', 'Ben'],
    }],
    balances: { Ana: 1234, Ben: -1234 },
    transfers: [{ from: 'Ben', to: 'Ana', amount: 1234 }],
  });

  assert.equal(csv, [
    'Description,Paid by,Amount,Split,Shared by',
    '"Dinner, ""nice""\nwith friends","Ana, Jr.",12.34,equal,"Ana, Ben"',
    '',
    'Person,Balance',
    'Ana,12.34',
    'Ben,-12.34',
    '',
    'From,To,Amount',
    'Ben,Ana,12.34',
  ].join('\r\n'));
});

test('renders all three headers with empty expenses and negative balances', () => {
  assert.equal(render({
    expenses: [],
    balances: { Ana: -500, Ben: 500 },
    transfers: [{ from: 'Ana', to: 'Ben', amount: 500 }],
  }), [
    'Description,Paid by,Amount,Split,Shared by',
    '',
    'Person,Balance',
    'Ana,-5.00',
    'Ben,5.00',
    '',
    'From,To,Amount',
    'Ana,Ben,5.00',
  ].join('\r\n'));
});
