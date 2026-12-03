// An export format is one file in src/exports/. It is discovered automatically.
// render() receives { expenses, balances, transfers, formatMoney } and returns a string.

export const id = 'csv';
export const label = 'CSV';
export const extension = 'csv';
export const mime = 'text/csv';

function field(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function row(values) {
  return values.map(field).join(',');
}

function decimal(cents) {
  return (cents / 100).toFixed(2);
}

export function render({ expenses, balances, transfers }) {
  const expenseRows = [
    row(['Description', 'Paid by', 'Amount', 'Split', 'Shared by']),
    ...expenses.map((expense) => row([
      expense.description,
      expense.paidBy,
      decimal(expense.amount),
      expense.split,
      expense.participants.join(', '),
    ])),
  ];
  const balanceRows = [
    row(['Person', 'Balance']),
    ...Object.entries(balances).map(([person, amount]) => row([person, decimal(amount)])),
  ];
  const transferRows = [
    row(['From', 'To', 'Amount']),
    ...transfers.map(({ from, to, amount }) => row([from, to, decimal(amount)])),
  ];
  return [expenseRows.join('\r\n'), balanceRows.join('\r\n'), transferRows.join('\r\n')].join('\r\n\r\n');
}
