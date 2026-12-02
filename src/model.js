import { balances } from './core/ledger.js';
import { settle } from './core/settle.js';
import { validateExpense } from './core/validate.js';

/**
 * state: { people: [names], expenses: [expense] }
 * An expense with no participants is shared by everyone.
 */
export function compute(state, splitsByMode) {
  const problems = state.expenses.flatMap((expense) =>
    validateExpense(expense, state.people).map((message) => `${expense.description || 'Expense'}: ${message}`),
  );
  if (problems.length) throw new Error(problems.join('\n'));

  const expenses = state.expenses.map((e) => ({
    ...e,
    participants: e.participants?.length ? e.participants : state.people,
  }));
  const net = balances(expenses, splitsByMode, state.people);
  return { expenses, balances: net, transfers: settle(net) };
}
