// A UI plugin is one file in src/plugins/. It is discovered automatically.
// init(app) runs once. app = { mount(el), onChange(cb), getState(), setState(s), formatMoney, buildInfo }
// onChange(cb) calls cb({ state, result }) now and after every change (result is null if the state is invalid).

export const id = 'totals';
export const label = 'Totals';

export function init(app) {
  const el = document.createElement('p');
  el.className = 'totals';
  app.mount(el);
  app.onChange(({ state }) => {
    const total = state.expenses.reduce((sum, e) => sum + e.amount, 0);
    el.textContent = `${state.expenses.length} expenses, ${app.formatMoney(total)} in total`;
  });
}
