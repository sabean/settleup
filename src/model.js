import { balances } from './core/ledger.js';
import { settle } from './core/settle.js';

/**
 * state: { people: [names], expenses: [expense] }
 * An expense with no participants is shared by everyone.
 */
export function compute(state, splitsByMode) {
  const expenses = state.expenses.map((e) => ({
    ...e,
    participants: e.participants?.length ? e.participants : state.people,
  }));
  const net = balances(expenses, splitsByMode, state.people);
  return { expenses, balances: net, transfers: settle(net) };
}
