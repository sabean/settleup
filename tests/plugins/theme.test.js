import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTheme } from '../../src/plugins/theme.js';

test('pickTheme restores a valid saved choice', () => {
  assert.equal(pickTheme('dark', false), 'dark');
  assert.equal(pickTheme('light', true), 'light');
});

test('pickTheme follows system preference when the saved choice is invalid', () => {
  assert.equal(pickTheme(null, true), 'dark');
  assert.equal(pickTheme(undefined, false), 'light');
  assert.equal(pickTheme('other', true), 'dark');
  assert.equal(pickTheme('other', false), 'light');
});
