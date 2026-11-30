// Contract tests: every module dropped into src/splits, src/exports or src/plugins is checked here
// automatically. A new feature needs its own test file, but it never needs to edit this one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadModules } from '../scripts/discover.mjs';
import { compute } from '../src/model.js';

// Small seeded random generator so failures are reproducible.
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const NAMES = ['Ana', 'Ben', 'Chloe', 'Dev', 'Eli', 'Fay'];

const splits = await loadModules('splits');
const exporters = await loadModules('exports');
const plugins = await loadModules('plugins');
const splitsByMode = Object.fromEntries(splits.map(({ mod }) => [mod.mode, mod.split]));

for (const { file, mod } of splits) {
  test(`split ${file}: exports the required fields`, () => {
    assert.equal(typeof mod.mode, 'string', 'mode');
    assert.equal(typeof mod.label, 'string', 'label');
    assert.equal(typeof mod.split, 'function', 'split()');
    assert.ok(mod.hint === null || typeof mod.hint === 'string', 'hint must be a string or null');
    if (mod.hint !== null) assert.equal(typeof mod.example, 'function', 'a mode with a hint must export example(participants, amount)');
    assert.equal(mod.mode, file.replace(/\.js$/, ''), 'mode must match the file name');
  });

  test(`split ${file}: shares add up to the amount, for 300 random expenses`, () => {
    const rand = rng(42);
    for (let i = 0; i < 300; i++) {
      const participants = NAMES.slice(0, 1 + Math.floor(rand() * NAMES.length));
      const amount = 1 + Math.floor(rand() * 200000);
      const details = mod.hint === null ? '' : mod.example(participants, amount);
      const expense = { id: i, description: 'x', paidBy: participants[0], amount, participants, split: mod.mode, details };
      const before = JSON.stringify(expense);
      const shares = mod.split(expense);
      assert.equal(JSON.stringify(expense), before, 'split() must not modify the expense');
      assert.deepEqual(Object.keys(shares).sort(), [...participants].sort(), 'one share per participant');
      for (const c of Object.values(shares)) assert.ok(Number.isInteger(c) && c >= 0, `share ${c} must be a whole number of cents`);
      assert.equal(Object.values(shares).reduce((a, b) => a + b, 0), amount, `shares of ${amount} for ${participants}`);
      assert.deepEqual(mod.split(expense), shares, 'deterministic');
    }
  });

  test(`split ${file}: whole balances always net to zero`, () => {
    const rand = rng(7);
    const people = NAMES.slice(0, 4);
    const expenses = Array.from({ length: 20 }, (_, i) => {
      const participants = people.filter(() => rand() > 0.3);
      const who = participants.length ? participants : people;
      const amount = 1 + Math.floor(rand() * 50000);
      return { id: i, description: 'x', paidBy: people[i % 4], amount, participants: who, split: mod.mode, details: mod.hint === null ? '' : mod.example(who, amount) };
    });
    const r = compute({ people, expenses }, splitsByMode);
    assert.equal(Object.values(r.balances).reduce((a, b) => a + b, 0), 0);
  });
}

for (const { file, mod } of exporters) {
  test(`export ${file}: renders a string for real data and for empty data`, () => {
    for (const k of ['id', 'label', 'extension', 'mime']) assert.equal(typeof mod[k], 'string', k);
    assert.equal(mod.id, file.replace(/\.js$/, ''), 'id must match the file name');
    const people = ['Ana', 'Ben'];
    const full = compute({ people, expenses: [{ id: 1, description: 'Dinner, "nice"', paidBy: 'Ana', amount: 1001, participants: [], split: 'equal', details: '' }] }, splitsByMode);
    const empty = compute({ people, expenses: [] }, splitsByMode);
    const fmt = (c) => `$${(c / 100).toFixed(2)}`;
    for (const r of [full, empty]) assert.equal(typeof mod.render({ ...r, formatMoney: fmt }), 'string');
  });
}

for (const { file, mod } of plugins) {
  test(`plugin ${file}: exports id, label and init()`, () => {
    assert.equal(typeof mod.id, 'string');
    assert.equal(typeof mod.label, 'string');
    assert.equal(typeof mod.init, 'function');
    assert.equal(mod.id, file.replace(/\.js$/, ''), 'id must match the file name');
  });
}
