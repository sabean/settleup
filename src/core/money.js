// Money is always integer cents. Never use floating point for amounts.

/** "12.34" -> 1234. Accepts up to two decimals; throws on anything else. */
export function toCents(input) {
  const s = String(input).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(s)) throw new Error(`Invalid amount: "${input}"`);
  const [whole, frac = ''] = s.split('.');
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'));
}

/** 1234 -> "$12.34" */
export function formatMoney(cents, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
}

/**
 * Split `total` cents in proportion to `weights` so the parts add up to exactly `total`
 * (largest-remainder method; ties go to the earlier index, so the result is deterministic).
 */
export function allocate(total, weights) {
  if (!Number.isInteger(total) || total < 0) throw new Error('total must be a non-negative integer');
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!(sum > 0) || weights.some((w) => w < 0)) throw new Error('weights must be >= 0 and sum to more than 0');
  const exact = weights.map((w) => (total * w) / sum);
  const parts = exact.map(Math.floor);
  let left = total - parts.reduce((a, b) => a + b, 0);
  const order = exact
    .map((x, i) => ({ i, rem: x - Math.floor(x) }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) parts[order[k].i] += 1;
  return parts;
}
