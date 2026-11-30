// Creates the GitHub issues in docs/issues/*.md in the repo you are standing in (needs `gh`).
//   node scripts/publish-issues.mjs            -> create them
//   node scripts/publish-issues.mjs --dry-run  -> just list them
// File format: first line "# Title", then "Labels: a, b", then the body.
import { readdirSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'issues');
const dry = process.argv.includes('--dry-run');
const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim();

const issues = readdirSync(dir)
  .filter((f) => /^\d+.*\.md$/.test(f))
  .sort()
  .map((f) => {
    const [first, second, ...rest] = readFileSync(join(dir, f), 'utf8').split(/\r?\n/);
    const labels = second.replace(/^Labels:\s*/i, '').split(',').map((s) => s.trim()).filter(Boolean);
    return { file: f, title: first.replace(/^#\s*/, ''), labels, body: rest.join('\n').trim() };
  });

for (const i of issues) console.log(`${i.file}: ${i.title}  [${i.labels.join(', ')}]`);
if (dry) process.exit(0);

for (const label of new Set(issues.flatMap((i) => i.labels))) gh('label', 'create', label, '--force');
const tmp = mkdtempSync(join(tmpdir(), 'issues-'));
for (const i of issues) {
  const bodyFile = join(tmp, i.file);
  writeFileSync(bodyFile, i.body);
  const args = ['issue', 'create', '--title', i.title, '--body-file', bodyFile];
  for (const l of i.labels) args.push('--label', l);
  console.log(gh(...args));
}
