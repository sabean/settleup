// An export format is one file in src/exports/. It is discovered automatically.
// render() receives { expenses, balances, transfers, formatMoney } and returns a string.

export const id = 'markdown';
export const label = 'Markdown';
export const extension = 'md';
export const mime = 'text/markdown';

export function render({ expenses, balances, transfers, formatMoney }) {
  const expenseRows = expenses.map((expense) =>
    `| ${String(expense.description ?? '').replaceAll('|', '\\|')} | ${expense.paidBy} | ${formatMoney(expense.amount)} | ${expense.participants.join(', ')} |`,
  );
  const balanceRows = Object.entries(balances).map(([person, amount]) =>
    `| ${person} | ${formatMoney(amount)} |`,
  );
  const payments = transfers.length
    ? transfers.map(({ from, to, amount }) => `- ${from} pays ${to} ${formatMoney(amount)}`).join('\n')
    : 'Everyone is settled.';

  return [
    '# Settle up',
    '',
    '## Expenses',
    '',
    '| Description | Paid by | Amount | Shared by |',
    '| --- | --- | --- | --- |',
    ...expenseRows,
    '',
    '## Balances',
    '',
    '| Person | Balance |',
    '| --- | --- |',
    ...balanceRows,
    '',
    '## Payments',
    '',
    payments,
  ].join('\n');
}
