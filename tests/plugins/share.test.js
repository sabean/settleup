import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeState, encodeState } from '../../src/plugins/share.js';

const state = {
  people: ['Ana', 'Zoë'],
  expenses: [{ id: 1, description: 'Dinner', amount: 1250 }],
};

test('share state round trips including non-ASCII names', () => {
  const hash = encodeState(state);
  assert.match(hash, /^#[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeState(hash), state);
});

test('invalid and tampered hashes are ignored', () => {
  assert.equal(decodeState('#garbage input'), null);
  assert.equal(decodeState('#not-valid-base64-json'), null);
});

test('decoded state must have the expected shape', () => {
  assert.equal(decodeState(encodeState({ people: ['Ana'], expenses: 'none' })), null);
  assert.equal(decodeState(encodeState({ people: ['Ana'], expenses: [{ amount: '12' }] })), null);
  assert.equal(decodeState(encodeState({ people: [3], expenses: [{ amount: 12 }] })), null);
});
