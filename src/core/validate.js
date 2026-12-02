export function validateExpense(expense, people) {
  const errors = [];

  if (typeof expense.description !== 'string' || !expense.description.trim()) {
    errors.push('description must not be blank');
  }
  if (!Number.isInteger(expense.amount) || expense.amount <= 0) {
    errors.push('amount must be a positive integer');
  }
  if (!people.includes(expense.paidBy)) {
    errors.push(`paid by "${expense.paidBy}" is not in the group`);
  }

  const participants = expense.participants ?? [];
  const seen = new Set();
  for (const participant of participants) {
    if (!people.includes(participant)) {
      errors.push(`participant "${participant}" is not in the group`);
    }
    if (seen.has(participant)) {
      errors.push(`participant "${participant}" is listed more than once`);
    }
    seen.add(participant);
  }

  return errors;
}
