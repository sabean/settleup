import { splits, exporters, plugins } from './manifest.js';
import { compute } from './model.js';
import { toCents, formatMoney } from './core/money.js';
import { demoState } from './demo.js';

const splitsByMode = Object.fromEntries(splits.map((m) => [m.mode, m.split]));
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (cents) => formatMoney(cents);

let state = structuredClone(demoState);
let nextId = Math.max(0, ...state.expenses.map((e) => e.id)) + 1;
const listeners = [];

function evaluate() {
  try {
    return { result: compute(state, splitsByMode), error: null };
  } catch (err) {
    return { result: null, error: err.message };
  }
}

function render() {
  const { result, error } = evaluate();
  const errBox = $('error');
  errBox.hidden = !error;
  errBox.textContent = error ?? '';

  $('people').value = state.people.join(', ');
  const paidBy = document.querySelector('[name=paidBy]');
  const keep = paidBy.value;
  paidBy.innerHTML = state.people.map((p) => `<option>${esc(p)}</option>`).join('');
  if (state.people.includes(keep)) paidBy.value = keep;

  $('expenses').innerHTML = state.expenses.length
    ? state.expenses
        .map(
          (e) => `<li><span>${esc(e.description)}<br><span class="sub">${esc(e.paidBy)} paid · ${esc(e.split)}${
            e.details ? ' ' + esc(e.details) : ''
          } · ${e.participants.length ? esc(e.participants.join(', ')) : 'everyone'}</span></span>
          <span>${money(e.amount)} <button class="ghost small" data-remove="${e.id}" aria-label="Remove ${esc(e.description)}">✕</button></span></li>`,
        )
        .join('')
    : '<li class="empty">No expenses yet.</li>';

  $('transfers').innerHTML = !result
    ? '<li class="empty">—</li>'
    : result.transfers.length
      ? result.transfers.map((t) => `<li><span>${esc(t.from)} pays ${esc(t.to)}</span><strong>${money(t.amount)}</strong></li>`).join('')
      : '<li class="empty">All settled.</li>';

  $('balances').innerHTML = result
    ? Object.entries(result.balances)
        .map(([name, c]) => `<li><span>${esc(name)}</span><span class="${c < 0 ? 'neg' : 'pos'}">${money(c)}</span></li>`)
        .join('')
    : '';

  for (const cb of listeners) cb({ state, result });
}

// --- the plugin API (see src/plugins/totals.js) ---
const buildInfo = await fetch('build-info.json').then((r) => r.json()).catch(() => null);
const app = {
  mount: (el) => $('plugins').append(el),
  onChange: (cb) => {
    listeners.push(cb);
    cb({ state, result: evaluate().result });
  },
  getState: () => structuredClone(state),
  setState: (next) => {
    state = structuredClone(next);
    nextId = Math.max(0, ...state.expenses.map((e) => e.id)) + 1;
    render();
  },
  formatMoney: money,
  buildInfo,
};

// --- form wiring ---
const form = $('add');
form.split.innerHTML = splits.map((m) => `<option value="${esc(m.mode)}">${esc(m.label)}</option>`).join('');
const syncDetails = () => {
  const m = splits.find((x) => x.mode === form.split.value);
  form.details.hidden = !m?.hint;
  form.details.placeholder = m?.hint ?? '';
};
form.split.addEventListener('change', syncDetails);
syncDetails();

form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const f = new FormData(form);
  try {
    const expense = {
      id: nextId++,
      description: String(f.get('description')).trim(),
      paidBy: String(f.get('paidBy')),
      amount: toCents(f.get('amount')),
      participants: String(f.get('participants')).split(',').map((s) => s.trim()).filter(Boolean),
      split: String(f.get('split')),
      details: String(f.get('details') ?? '').trim(),
    };
    const next = { ...state, expenses: [...state.expenses, expense] };
    compute(next, splitsByMode); // reject an expense that cannot be computed
    state = next;
    form.reset();
    syncDetails();
    render();
  } catch (err) {
    $('error').hidden = false;
    $('error').textContent = err.message;
  }
});

$('people').addEventListener('change', (ev) => {
  state = { ...state, people: [...new Set(ev.target.value.split(',').map((s) => s.trim()).filter(Boolean))] };
  render();
});

$('expenses').addEventListener('click', (ev) => {
  const id = ev.target.closest('[data-remove]')?.dataset.remove;
  if (!id) return;
  state = { ...state, expenses: state.expenses.filter((e) => String(e.id) !== id) };
  render();
});

$('exports').innerHTML = exporters.map((x) => `<button class="ghost" data-export="${esc(x.id)}">Download ${esc(x.label)}</button>`).join('');
$('exports').addEventListener('click', (ev) => {
  const x = exporters.find((e) => e.id === ev.target.dataset.export);
  const { result } = evaluate();
  if (!x || !result) return;
  const blob = new Blob([x.render({ ...result, formatMoney: money })], { type: x.mime });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `settleup.${x.extension}` });
  a.click();
  URL.revokeObjectURL(a.href);
});

render();
for (const p of plugins) p.init(app);

$('build').textContent = buildInfo
  ? `settleup ${buildInfo.version} · build ${buildInfo.sha} · ${buildInfo.splits.length} split modes · ${buildInfo.exports.length} exports · ${buildInfo.plugins.length} plugins`
  : 'dev build';
