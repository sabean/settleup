# settleup

Split shared expenses and see who pays whom. A tiny, **dependency-free** web app (plain JavaScript, no npm install) built as a safe playground for coding agents: every change is verifiable by tests, and every merge to `main` is published and checked automatically.

**Live site:** `https://<owner>.github.io/<repo>/` (after the first deploy)

## Run it

You need Node 20 or newer. Nothing to install.

```bash
npm test          # unit + contract tests (about 3 seconds)
npm run build     # builds dist/ and prints what it found
npm run serve     # builds, then serves http://localhost:8080
npm run verify    # tests + build: what CI runs
```

## How a change reaches the live site

```
issue  ->  agent branch + pull request  ->  CI (npm test + build)  ->  you merge
                                                                         |
   live page shows the new build  <-  Pages deploy  <-  tests + build on main
                  |
        "verify-live" job fetches build-info.json from the live site
        and fails if it does not report the merged commit
```

The footer of the page shows `build <sha> · N split modes · N exports · N plugins`, so after a merge you can see the new feature count appear on the live site.

## How it is organised

Adding a feature means adding **one file**; nothing else is edited, so many people (or agents) can work in parallel without merge conflicts.

| Folder | One file adds | Checked by |
| --- | --- | --- |
| `src/splits/` | a way to split an expense (equal, percent, shares, ...) | `tests/contract.test.js` automatically |
| `src/exports/` | a download format (JSON, CSV, ...) | the same contract test |
| `src/plugins/` | a UI add-on (totals, dark mode, ...) | the same contract test |

Details are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Rules for coding agents are in [AGENTS.md](AGENTS.md).

## The backlog

The work to do is in [docs/issues/](docs/issues/): ten issues, seven of which are independent and can run in parallel, one pair that depends on each other, and one deliberately vague one that should make an agent ask a question.

| # | Issue | Kind |
| --- | --- | --- |
| 01 | Percentages split | parallel |
| 02 | Shares split | parallel |
| 03 | Exact amounts split | parallel |
| 04 | CSV export | parallel |
| 05 | Markdown export | parallel |
| 06 | Dark mode | parallel |
| 07 | Shareable link | parallel |
| 08 | Validation rules | first of a pair |
| 09 | Wire validation in | **depends on 08** |
| 10 | Tax and tip | vague on purpose: should trigger a question |

Create them on GitHub with `npm run issues` (needs the `gh` CLI; `-- --dry-run` lists them first).
