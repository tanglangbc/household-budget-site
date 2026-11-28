// HomeBudget: hash router, household state and every control's wiring.
// The site is static files only — state lives in localStorage, math in calc.js,
// pages in views.js. window.__shotReady tells a screenshot script the page
// has finished rendering.
//
//   #/                dashboard
//   #/planner         monthly planner (search / filter / sort / edit)
//   #/split           50/30/20 calculator
//   #/emergency       emergency-fund calculator
//   #/debt            debt payoff: snowball vs avalanche
//   #/goals           savings goals
//   #/guide           methods, sources, honesty notes

import { CATEGORIES, EXAMPLE_DEBTS, EXAMPLE_EXPENSES, EXAMPLE_GOALS, EXAMPLE_HOUSEHOLD } from './data.js';
import { bucketTotal, compareDebtStrategies, money } from './calc.js';
import { dashboard, debtResult, debtView, emergencyResult, emergencyView, esc, goalsView, guideView, notFound, planner, splitView } from './views.js';

const app = document.getElementById('app');
const STORE_KEY = 'homebudget-v1';

function loadState() {
  const fresh = {
    income: EXAMPLE_HOUSEHOLD.monthlyTakeHomePay,
    expenses: EXAMPLE_EXPENSES.map((e) => ({ ...e })),
    debts: EXAMPLE_DEBTS.map((d) => ({ ...d })),
    goals: EXAMPLE_GOALS.map((g) => ({ ...g })),
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (!saved) return fresh;
    if (Number.isFinite(saved.income) && saved.income >= 0) fresh.income = saved.income;
    if (Array.isArray(saved.expenses) && saved.expenses.length > 0) fresh.expenses = saved.expenses;
    if (Array.isArray(saved.debts) && saved.debts.length > 0) fresh.debts = saved.debts;
    if (Array.isArray(saved.goals)) fresh.goals = saved.goals;
  } catch { /* a corrupt store just means the example loads */ }
  return fresh;
}

function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch { /* private mode: the page still works for the session */ }
}

const state = loadState();

const num = (el, fallback) => {
  const v = Number(el.value);
  return Number.isFinite(v) && v >= 0 ? v : fallback;
};

function setActiveNav(route) {
  for (const a of document.querySelectorAll('[data-nav]')) {
    a.classList.toggle('active', a.dataset.nav === route);
  }
}

// ---- planner: search / filter / sort / edit -------------------------------

function renderExpenseRows() {
  const q = (document.getElementById('expense-search').value || '').trim().toLowerCase();
  const cat = document.getElementById('expense-category').value;
  const bucket = document.getElementById('expense-bucket').value;
  const sort = document.getElementById('expense-sort').value;
  let rows = state.expenses.filter(
    (e) =>
      (!q || e.name.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)) &&
      (!cat || e.category === cat) &&
      (!bucket || e.bucket === bucket),
  );
  if (sort === 'amount-asc') rows = [...rows].sort((a, b) => a.amount - b.amount);
  else if (sort === 'name-asc') rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));
  else rows = [...rows].sort((a, b) => b.amount - a.amount);

  document.getElementById('expense-rows').innerHTML = rows
    .map(
      (e) => `<tr>
        <td><input class="cell-input" data-expense-name="${esc(e.id)}" value="${esc(e.name)}" aria-label="Expense name"></td>
        <td>${esc(e.category)}</td><td>${e.bucket === 'needs' ? 'Needs' : e.bucket === 'wants' ? 'Wants' : 'Savings'}</td>
        <td class="num">$<input class="cell-input num" data-expense-amount="${esc(e.id)}" type="number" min="0" step="1" value="${e.amount}" aria-label="Amount for ${esc(e.name)}"></td>
        <td><button class="btn ghost small" data-remove-expense="${esc(e.id)}" type="button">Remove</button></td>
      </tr>`,
    )
    .join('') || `<tr><td colspan="5">No expenses match — clear the search or add one below.</td></tr>`;
  document.getElementById('expense-count').textContent =
    `Showing ${rows.length} of ${state.expenses.length} expenses · total ${money(rows.reduce((s, e) => s + e.amount, 0))} in view`;

  for (const input of document.querySelectorAll('[data-expense-amount]')) {
    input.addEventListener('change', () => {
      const row = state.expenses.find((e) => e.id === input.dataset.expenseAmount);
      if (row) { row.amount = num(input, row.amount); saveState(state); render(); }
    });
  }
  for (const input of document.querySelectorAll('[data-expense-name]')) {
    input.addEventListener('change', () => {
      const row = state.expenses.find((e) => e.id === input.dataset.expenseName);
      if (row && input.value.trim()) { row.name = input.value.trim(); saveState(state); }
    });
  }
  for (const btn of document.querySelectorAll('[data-remove-expense]')) {
    btn.addEventListener('click', () => {
      state.expenses = state.expenses.filter((e) => e.id !== btn.dataset.removeExpense);
      saveState(state);
      render();
    });
  }
}

function bindPlanner() {
  const catSelect = document.getElementById('expense-category');
  const formCat = document.querySelector('#add-expense select[name="category"]');
  for (const c of CATEGORIES) {
    catSelect.insertAdjacentHTML('beforeend', `<option>${esc(c)}</option>`);
    formCat.insertAdjacentHTML('beforeend', `<option>${esc(c)}</option>`);
  }
  renderExpenseRows();
  for (const id of ['expense-search', 'expense-category', 'expense-bucket', 'expense-sort']) {
    document.getElementById(id).addEventListener('input', renderExpenseRows);
  }
  document.getElementById('income-input').addEventListener('change', (ev) => {
    state.income = num(ev.target, state.income);
    saveState(state);
    render();
  });
  document.getElementById('add-expense').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const amount = Number(f.get('amount'));
    if (!f.get('name').trim() || !Number.isFinite(amount) || amount < 0) return;
    state.expenses.push({
      id: `custom-${Date.now()}`,
      name: f.get('name').trim(),
      category: f.get('category'),
      bucket: f.get('bucket'),
      amount,
    });
    saveState(state);
    ev.target.reset();
    render();
  });
  document.getElementById('reset-example').addEventListener('click', () => {
    state.income = EXAMPLE_HOUSEHOLD.monthlyTakeHomePay;
    state.expenses = EXAMPLE_EXPENSES.map((e) => ({ ...e }));
    saveState(state);
    render();
  });
}

// ---- 50/30/20 --------------------------------------------------------------

function bindSplit() {
  document.getElementById('split-income').addEventListener('change', (ev) => {
    state.income = num(ev.target, state.income);
    saveState(state);
    render();
  });
}

// ---- emergency fund ---------------------------------------------------------

function bindEmergency() {
  const update = () => {
    const essential = num(document.getElementById('ef-essential'), bucketTotal(state.expenses, 'needs'));
    const months = num(document.getElementById('ef-months'), 6);
    const saved = num(document.getElementById('ef-saved'), 0);
    const deposit = num(document.getElementById('ef-deposit'), 0);
    document.getElementById('ef-months-label').textContent = `${months} months`;
    document.getElementById('ef-result').innerHTML = emergencyResult(essential, months, saved, deposit);
  };
  for (const id of ['ef-essential', 'ef-months', 'ef-saved', 'ef-deposit']) {
    document.getElementById(id).addEventListener('input', update);
  }
  update();
}

// ---- debt payoff ------------------------------------------------------------

function bindDebt() {
  const update = () => {
    const extra = num(document.getElementById('debt-extra'), 0);
    const comp = compareDebtStrategies(state.debts, extra);
    document.getElementById('debt-result').innerHTML = debtResult(comp, state.debts);
  };
  document.getElementById('debt-extra').addEventListener('input', update);
  update();
}

// ---- savings goals ----------------------------------------------------------

function bindGoals() {
  for (const btn of document.querySelectorAll('[data-deposit]')) {
    btn.addEventListener('click', () => {
      const goal = state.goals.find((g) => g.id === btn.dataset.deposit);
      if (goal) {
        goal.saved = Math.min(goal.target, goal.saved + goal.monthly);
        saveState(state);
        render();
      }
    });
  }
  for (const btn of document.querySelectorAll('[data-remove-goal]')) {
    btn.addEventListener('click', () => {
      state.goals = state.goals.filter((g) => g.id !== btn.dataset.removeGoal);
      saveState(state);
      render();
    });
  }
  document.getElementById('add-goal').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const target = Number(f.get('target'));
    const saved = Math.max(0, Number(f.get('saved')) || 0);
    const monthly = Math.max(0, Number(f.get('monthly')) || 0);
    if (!f.get('name').trim() || !Number.isFinite(target) || target <= 0) return;
    state.goals.push({
      id: `goal-${Date.now()}`,
      name: f.get('name').trim(),
      target,
      saved: Math.min(saved, target),
      monthly,
      icon: '🎯',
    });
    saveState(state);
    ev.target.reset();
    render();
  });
}

// ---- router -----------------------------------------------------------------

const ROUTES = {
  '/': () => ({ html: dashboard(state), bind: null, title: 'HomeBudget — A household budget that adds up' }),
  '/planner': () => ({ html: planner(state), bind: bindPlanner, title: 'Monthly planner | HomeBudget' }),
  '/split': () => ({ html: splitView(state), bind: bindSplit, title: '50/30/20 calculator | HomeBudget' }),
  '/emergency': () => ({ html: emergencyView(state), bind: bindEmergency, title: 'Emergency fund calculator | HomeBudget' }),
  '/debt': () => ({ html: debtView(state), bind: bindDebt, title: 'Debt payoff: snowball vs avalanche | HomeBudget' }),
  '/goals': () => ({ html: goalsView(state), bind: bindGoals, title: 'Savings goals | HomeBudget' }),
  '/guide': () => ({ html: guideView(), bind: null, title: 'Guide & sources | HomeBudget' }),
};

function render() {
  window.__shotReady = false;
  const path = location.hash.replace(/^#/, '') || '/';
  const route = ROUTES[path] || null;
  const page = route ? route() : { html: notFound(), bind: null, title: 'Not found | HomeBudget' };
  document.title = page.title;
  app.innerHTML = page.html;
  setActiveNav(path === '/' ? 'dashboard' : path.slice(1));
  if (page.bind) page.bind();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
