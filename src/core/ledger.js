// Turns expenses into net balances. Positive = is owed money, negative = owes money.
//
// An expense: { id, description, paidBy, amount (cents), participants: [names], split: 'equal', details: '' }
// A split strategy is a function (expense) -> { name: cents } whose values sum to expense.amount.

export function sharesFor(expense, splitsByMode) {
  const fn = splitsByMode[expense.split];
  if (!fn) throw new Error(`Unknown split mode "${expense.split}"`);
  const shares = fn(expense);
  const total = Object.values(shares).reduce((a, b) => a + b, 0);
  if (total !== expense.amount) {
    throw new Error(`Split "${expense.split}" produced ${total} cents for an expense of ${expense.amount}`);
  }
  return shares;
}

export function balances(expenses, splitsByMode, people = []) {
  const net = Object.fromEntries(people.map((p) => [p, 0]));
  for (const e of expenses) {
    net[e.paidBy] = (net[e.paidBy] ?? 0) + e.amount;
    for (const [name, cents] of Object.entries(sharesFor(e, splitsByMode))) {
      net[name] = (net[name] ?? 0) - cents;
    }
  }
  return Object.fromEntries(Object.entries(net).sort(([a], [b]) => a.localeCompare(b)));
}
