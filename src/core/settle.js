// Fewest-ish payments that clear all balances (greedy: biggest debtor pays biggest creditor).

export function settle(net) {
  const total = Object.values(net).reduce((a, b) => a + b, 0);
  if (total !== 0) throw new Error(`Balances must add up to zero, got ${total}`);
  const debtors = [];
  const creditors = [];
  for (const [name, cents] of Object.entries(net)) {
    if (cents < 0) debtors.push({ name, cents: -cents });
    else if (cents > 0) creditors.push({ name, cents });
  }
  const byBiggest = (a, b) => b.cents - a.cents || a.name.localeCompare(b.name);
  const transfers = [];
  while (debtors.length && creditors.length) {
    debtors.sort(byBiggest);
    creditors.sort(byBiggest);
    const d = debtors[0];
    const c = creditors[0];
    const amount = Math.min(d.cents, c.cents);
    transfers.push({ from: d.name, to: c.name, amount });
    d.cents -= amount;
    c.cents -= amount;
    if (d.cents === 0) debtors.shift();
    if (c.cents === 0) creditors.shift();
  }
  return transfers;
}
