import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('the build produces a site with a manifest and build info', () => {
  const dist = mkdtempSync(join(tmpdir(), 'settleup-'));
  execFileSync(process.execPath, ['scripts/build.mjs'], { env: { ...process.env, DIST: dist, GITHUB_SHA: 'abcdef1234567' } });
  for (const f of ['index.html', 'app.js', 'style.css', 'manifest.js', 'build-info.json', 'splits/equal.js']) {
    assert.ok(existsSync(join(dist, f)), `${f} is in the build`);
  }
  const info = JSON.parse(readFileSync(join(dist, 'build-info.json'), 'utf8'));
  assert.equal(info.sha, 'abcdef1');
  assert.ok(info.splits.includes('equal') && info.exports.includes('json') && info.plugins.includes('totals'));
  const manifest = readFileSync(join(dist, 'manifest.js'), 'utf8');
  assert.match(manifest, /from '\.\/splits\/equal\.js'/);
});
