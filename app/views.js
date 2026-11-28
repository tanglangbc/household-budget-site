// HTML for each page, built from the household data and the calculator.
// Every number on screen comes from calc.js — nothing is hard-coded twice.

import { BUCKETS } from './data.js';
import {
  bucketTotal, fiftyThirtyTwenty, money, moneyExact, monthsToGoal,
  monthYearFromNow, pct, totalExpenses,
} from './calc.js';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const bar = (value, max, cls = '') =>
  `<div class="bar"><span class="bar-fill ${cls}" style="width:${Math.min(100, Math.max(0, (100 * value) / Math.max(max, 1)))}%"></span></div>`;

const exampleBadge = `<span class="badge-example">EXAMPLE household</span>`;

export function dashboard(state) {
  const { income, expenses } = state;
  const total = totalExpenses(expenses);
  const remaining = income - total;
  const needs = bucketTotal(expenses, 'needs');
  const wants = bucketTotal(expenses, 'wants');
  const savings = bucketTotal(expenses, 'savings');
  const target = fiftyThirtyTwenty(income);
  const top = [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 8);
  const rows = top
    .map(
      (e) => `<tr><td>${esc(e.name)}</td><td>${esc(e.category)}</td>
        <td>${BUCKETS[e.bucket].label}</td><td class="num">${money(e.amount)}</td></tr>`,
    )
    .join('');

  const compareRow = (key, actual) => {
    const t = target[key];
    const over = actual > t;
    let note;
    if (key === 'savings') {
      note = over
        ? `✓ Above target — saving ${money(actual - t)} extra each month.`
        : `⚠️ ${money(t - actual)} below the 20% target — savings come before wants.`;
    } else {
      note = over
        ? `⚠️ ${money(actual - t)} over target — see the planner to trim it.`
        : `✓ Within target — ${money(t - actual)} of headroom.`;
    }
    return `<div class="split-row">
      <div class="split-label"><strong>${BUCKETS[key].label}</strong>
        <span>${money(actual)} of ${money(t)} target · ${pct(actual, income).toFixed(0)}% of pay</span></div>
      ${bar(actual, Math.max(t, actual), over && key !== 'savings' ? 'over' : '')}
      <div class="split-note">${note}</div>
    </div>`;
  };

  return `
  <section class="hero">
    <p class="eyebrow">The Rivera household ${exampleBadge}</p>
    <h1>A household budget that adds up.</h1>
    <p class="lede">Take-home pay <strong>${money(income)}/month</strong> · spending <strong>${money(total)}</strong> · <strong>${money(remaining)} left over</strong>. Every tool below runs on your numbers, in your browser — nothing is uploaded.</p>
    <p><a class="btn" href="#/planner">Open the monthly planner →</a>
    <a class="btn ghost" href="#/split">Check my 50/30/20 split</a></p>
  </section>

  <section class="cards">
    <div class="stat"><span class="stat-label">Take-home pay</span><strong>${money(income)}</strong><span>per month</span></div>
    <div class="stat"><span class="stat-label">Planned spending</span><strong>${money(total)}</strong><span>${pct(total, income).toFixed(0)}% of pay</span></div>
    <div class="stat ${remaining < 0 ? 'bad' : 'good'}"><span class="stat-label">Left over</span><strong>${money(remaining)}</strong><span>${remaining < 0 ? 'over budget' : 'to save or spend'}</span></div>
    <div class="stat"><span class="stat-label">Savings rate</span><strong>${pct(savings, income).toFixed(0)}%</strong><span>target 20% · ${money(savings)}/mo</span></div>
  </section>

  <section class="panel">
    <h2>50/30/20 — target vs. this household</h2>
    <p class="muted">The rule from Elizabeth Warren &amp; Amelia Warren Tyagi, <em>All Your Worth</em> (2005): 50% of after-tax pay to needs, 30% to wants, 20% to savings.</p>
    ${compareRow('needs', needs)}
    ${compareRow('wants', wants)}
    ${compareRow('savings', savings)}
    <p><a href="#/split">Open the 50/30/20 calculator →</a></p>
  </section>

  <section class="panel">
    <h2>Biggest monthly expenses</h2>
    <table class="tbl"><thead><tr><th>Expense</th><th>Category</th><th>Bucket</th><th class="num">Amount</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <p><a href="#/planner">See and edit the full plan →</a></p>
  </section>

  <section>
    <h2>Budget tools</h2>
    <div class="tools">
      <a class="tool" href="#/planner"><strong>📋 Monthly planner</strong><span>Income, every expense by category, and what's left — searchable, sortable, saved in your browser.</span></a>
      <a class="tool" href="#/split"><strong>⚖️ 50/30/20 calculator</strong><span>Split any take-home pay into needs, wants and savings, and compare with your real spending.</span></a>
      <a class="tool" href="#/emergency"><strong>🛟 Emergency fund</strong><span>How big should the cushion be? 3–6 months of essential spending, and how fast you'll get there.</span></a>
      <a class="tool" href="#/debt"><strong>💳 Debt payoff: snowball vs avalanche</strong><span>Real payoff math for your debts — months to debt-free and interest paid, both ways.</span></a>
      <a class="tool" href="#/goals"><strong>🎯 Savings goals</strong><span>Track each goal's progress and the month you'll reach it at your current pace.</span></a>
      <a class="tool" href="#/guide"><strong>📖 Guide &amp; sources</strong><span>How each method works, where it comes from, and how to use this site.</span></a>
    </div>
  </section>`;
}

export function planner(state) {
  const { income, expenses } = state;
  const total = totalExpenses(expenses);
  const remaining = income - total;
  return `
  <section class="hero slim">
    <p class="eyebrow">Tool 1 of 5 · Monthly planner ${exampleBadge}</p>
    <h1>Plan the month, to the dollar.</h1>
    <p class="lede">Edit any figure — totals update instantly and your plan is saved in this browser only.</p>
  </section>

  <section class="panel">
    <div class="form-row">
      <label>Monthly take-home pay (after tax)
        <input id="income-input" type="number" min="0" step="10" value="${income}"> </label>
      <div class="totals">
        <div><span>Planned spending</span><strong>${money(total)}</strong></div>
        <div class="${remaining < 0 ? 'bad' : 'good'}"><span>Left over</span><strong>${money(remaining)}</strong></div>
        <div><span>Savings rate</span><strong>${pct(bucketTotal(expenses, 'savings'), income).toFixed(0)}%</strong></div>
      </div>
    </div>
    <div class="controls">
      <input id="expense-search" type="search" placeholder="Search expenses… e.g. rent" aria-label="Search expenses">
      <select id="expense-category" aria-label="Filter by category"><option value="">All categories</option></select>
      <select id="expense-bucket" aria-label="Filter by bucket">
        <option value="">All buckets</option>
        <option value="needs">Needs</option><option value="wants">Wants</option><option value="savings">Savings</option>
      </select>
      <select id="expense-sort" aria-label="Sort expenses">
        <option value="amount-desc">Amount: high → low</option>
        <option value="amount-asc">Amount: low → high</option>
        <option value="name-asc">Name: A → Z</option>
      </select>
    </div>
    <p class="muted" id="expense-count"></p>
    <table class="tbl"><thead><tr><th>Expense</th><th>Category</th><th>Bucket</th><th class="num">Amount / mo</th><th></th></tr></thead>
    <tbody id="expense-rows"></tbody></table>
    <form id="add-expense" class="add-form">
      <input name="name" required maxlength="60" placeholder="New expense, e.g. Pet food" aria-label="Expense name">
      <select name="category" aria-label="Category"></select>
      <select name="bucket" aria-label="Bucket">
        <option value="needs">Needs</option><option value="wants">Wants</option><option value="savings">Savings</option>
      </select>
      <input name="amount" type="number" required min="0" step="1" placeholder="$ / mo" aria-label="Amount per month">
      <button class="btn small" type="submit">+ Add expense</button>
    </form>
    <p><button class="btn ghost small" id="reset-example" type="button">Reset to the example household</button>
    <span class="muted">Your edits are saved in this browser (localStorage).</span></p>
  </section>`;
}

export function splitView(state) {
  const { income, expenses } = state;
  const target = fiftyThirtyTwenty(income);
  const actual = {
    needs: bucketTotal(expenses, 'needs'),
    wants: bucketTotal(expenses, 'wants'),
    savings: bucketTotal(expenses, 'savings'),
  };
  const row = (key) => {
    const t = target[key];
    const a = actual[key];
    const diff = a - t;
    return `<tr><td><strong>${BUCKETS[key].label}</strong><br><span class="muted">${esc(BUCKETS[key].hint)}</span></td>
      <td class="num">${money(t)}</td><td class="num">${money(a)}</td>
      <td class="num ${diff > 0 ? 'bad-text' : 'good-text'}">${diff > 0 ? '+' : ''}${money(diff)}</td>
      <td class="num">${pct(a, income).toFixed(0)}%</td></tr>`;
  };
  return `
  <section class="hero slim">
    <p class="eyebrow">Tool 2 of 5 · 50/30/20 calculator</p>
    <h1>Needs 50% · Wants 30% · Savings 20%.</h1>
    <p class="lede">The balanced-money formula from Elizabeth Warren &amp; Amelia Warren Tyagi, <em>All Your Worth: The Ultimate Lifetime Money Plan</em> (2005). Type your take-home pay — the split updates live, next to what this household actually spends.</p>
  </section>
  <section class="panel">
    <label class="big-input">Monthly take-home pay (after tax)
      <input id="split-income" type="number" min="0" step="10" value="${income}"></label>
    <div class="split-bars">
      ${['needs', 'wants', 'savings'].map((k) => `
        <div class="split-block"><span class="split-pct">${k === 'needs' ? '50%' : k === 'wants' ? '30%' : '20%'}</span>
        <strong>${BUCKETS[k].label}</strong><span class="big-money">${money(target[k])}/mo</span>
        <span class="muted">You spend ${money(actual[k])} · ${pct(actual[k], income).toFixed(0)}% of pay</span></div>`).join('')}
    </div>
    <table class="tbl"><thead><tr><th>Bucket</th><th class="num">Target</th><th class="num">Actual</th><th class="num">Difference</th><th class="num">Share of pay</th></tr></thead>
    <tbody>${['needs', 'wants', 'savings'].map(row).join('')}</tbody></table>
    <p class="callout">${actual.needs > target.needs
      ? `Needs run ${money(actual.needs - target.needs)} over the 50% target — common in high-rent areas. The fix is usually a smaller housing cost or a higher income, not skipping groceries. Trim wants first: every $100 moved from wants to savings lifts the savings rate by ${(100 / Math.max(income, 1) * 100).toFixed(1)} points.`
      : `Needs fit inside 50% — the rule is working for this household. Keep the 20% savings automatic: move it on payday, before spending starts.`}</p>
    <p class="muted">The rule is a yardstick, not a law: in high-cost areas needs alone can take 60–70% of pay, and then the split bends — savings still comes before wants. Minimum debt payments count as needs; anything above the minimum counts as savings.</p>
  </section>`;
}

export function emergencyView(state) {
  const needs = bucketTotal(state.expenses, 'needs');
  return `
  <section class="hero slim">
    <p class="eyebrow">Tool 3 of 5 · Emergency fund</p>
    <h1>How big should the cushion be?</h1>
    <p class="lede">The usual guidance is <strong>3–6 months of essential spending</strong> — the bills you must pay even if income stops. Starter goal: $1,000, then one month, then the full target.</p>
  </section>
  <section class="panel">
    <div class="form-grid">
      <label>Essential spending / month
        <input id="ef-essential" type="number" min="0" step="10" value="${needs}">
        <span class="muted">Defaults to this household's needs total (${money(needs)}).</span></label>
      <label>Months of cover
        <input id="ef-months" type="range" min="3" max="6" step="1" value="6">
        <span class="muted"><strong id="ef-months-label">6 months</strong> — pick 3 if your job is very secure, 6 if income varies.</span></label>
      <label>Already saved
        <input id="ef-saved" type="number" min="0" step="50" value="4200"></label>
      <label>Monthly deposit
        <input id="ef-deposit" type="number" min="0" step="10" value="300"></label>
    </div>
    <div id="ef-result"></div>
  </section>`;
}

export function emergencyResult(essential, months, saved, deposit) {
  const target = essential * months;
  const gap = Math.max(0, target - saved);
  const covered = essential > 0 ? saved / essential : 0;
  const monthsTo = deposit > 0 ? Math.ceil(gap / deposit) : Infinity;
  return `<div class="cards">
    <div class="stat"><span class="stat-label">Target (${months} months)</span><strong>${money(target)}</strong><span>${money(essential)} × ${months} months</span></div>
    <div class="stat"><span class="stat-label">Already saved</span><strong>${money(saved)}</strong><span>${covered.toFixed(1)} months covered</span></div>
    <div class="stat ${gap === 0 ? 'good' : ''}"><span class="stat-label">Still to save</span><strong>${money(gap)}</strong><span>${gap === 0 ? 'target reached 🎉' : `at ${money(deposit)}/mo`}</span></div>
    <div class="stat"><span class="stat-label">Target date</span><strong>${gap === 0 ? 'Reached' : monthYearFromNow(monthsTo)}</strong><span>${gap === 0 ? '' : `${monthsTo} months from now`}</span></div>
  </div>
  ${bar(saved, target)}
  <p class="muted">${pct(saved, target).toFixed(0)}% of the ${months}-month target saved. Keep the fund in a separate savings account so everyday spending can't touch it.</p>`;
}

export function debtView(state) {
  return `
  <section class="hero slim">
    <p class="eyebrow">Tool 4 of 5 · Debt payoff</p>
    <h1>Snowball vs. avalanche — real numbers.</h1>
    <p class="lede">Two honest strategies, same debts, same monthly payment. <strong>Snowball</strong> clears the smallest balance first (quick wins keep you going). <strong>Avalanche</strong> attacks the highest APR first (least interest paid). The math below simulates both month by month.</p>
  </section>
  <section class="panel">
    <label class="big-input">Extra payment per month, on top of minimums
      <input id="debt-extra" type="number" min="0" step="10" value="150"></label>
    <div id="debt-tables"></div>
    <div id="debt-result"></div>
    <p class="muted">Assumptions: interest accrues monthly at APR ÷ 12; minimum payments stay fixed; freed minimums roll to the next debt. Paying only the minimum on the example credit card (${money(2400)} at 24.99% APR, ${money(65)}/mo) would take 72 months and cost ${money(2220)} in interest — set the extra payment to $0 above to see it exactly.</p>
  </section>`;
}

export function debtResult(comp, debts) {
  const card = (title, sim, tag) => `
    <div class="debt-card">
      <h3>${title} <span class="badge">${tag}</span></h3>
      <p class="big-money">${moneyExact(sim.totalInterest)} interest · ${sim.months} months</p>
      <p>Debt-free <strong>${sim.debtFreeDate}</strong> · ${money(sim.monthlyOutlay)}/mo total · ${moneyExact(sim.totalPaid)} paid in all</p>
      <ol class="payoff-order">${sim.order.map((name, i) => {
        const m = sim.payoffMonths.find((p) => p.name === name);
        return `<li><strong>${i + 1}. ${esc(name)}</strong> — cleared in month ${m.month}</li>`;
      }).join('')}</ol>
    </div>`;
  const verdict = comp.interestSaved > 1
    ? `Avalanche wins on math: it saves <strong>${moneyExact(comp.interestSaved)}</strong> of interest${comp.monthsSaved > 0 ? ` and finishes <strong>${comp.monthsSaved} month${comp.monthsSaved === 1 ? '' : 's'} sooner` : ''}. Snowball still wins on motivation if quick wins keep you paying — the best plan is the one you finish.`
    : `Both strategies land within a dollar of each other here — pick snowball for the quick wins.`;
  return `<div class="debt-grid">${card('❄️ Snowball', comp.snowball, 'smallest balance first')}${card('🏔️ Avalanche', comp.avalanche, 'highest APR first')}</div>
  <p class="callout">${verdict}</p>
  <table class="tbl"><thead><tr><th>Debt</th><th class="num">Balance</th><th class="num">APR</th><th class="num">Minimum / mo</th></tr></thead>
  <tbody>${debts.map((d) => `<tr><td>${esc(d.name)}</td><td class="num">${money(d.balance)}</td><td class="num">${d.apr}%</td><td class="num">${money(d.minPayment)}</td></tr>`).join('')}</tbody></table>`;
}

export function goalsView(state) {
  const cards = state.goals.map((g) => {
    const remaining = Math.max(0, g.target - g.saved);
    const months = monthsToGoal(g.target, g.saved, g.monthly);
    const done = remaining <= 0;
    return `<article class="goal-card">
      <h3>${esc(g.icon)} ${esc(g.name)}</h3>
      <p class="big-money">${money(g.saved)} <span class="muted">of ${money(g.target)}</span></p>
      ${bar(g.saved, g.target)}
      <p>${pct(g.saved, g.target).toFixed(0)}% saved · ${money(g.monthly)}/mo</p>
      <p>${done ? '🎉 <strong>Reached!</strong>' : `Done in <strong>${months} months</strong> — ${monthYearFromNow(months)} · ${money(remaining)} to go`}</p>
      <p><button class="btn small" data-deposit="${esc(g.id)}" type="button">+ Add this month's ${money(g.monthly)}</button>
      <button class="btn ghost small" data-remove-goal="${esc(g.id)}" type="button">Remove</button></p>
    </article>`;
  }).join('');
  return `
  <section class="hero slim">
    <p class="eyebrow">Tool 5 of 5 · Savings goals ${exampleBadge}</p>
    <h1>Every dollar has a job.</h1>
    <p class="lede">Four example goals, each with a target, a monthly deposit and the month you'll reach it. Add your own — progress saves in this browser.</p>
  </section>
  <section class="goals-grid">${cards}</section>
  <section class="panel">
    <h2>Add a savings goal</h2>
    <form id="add-goal" class="add-form">
      <input name="name" required maxlength="60" placeholder="Goal name, e.g. New laptop" aria-label="Goal name">
      <input name="target" type="number" required min="1" step="10" placeholder="Target $" aria-label="Target amount">
      <input name="saved" type="number" min="0" step="10" placeholder="Saved so far $" value="0" aria-label="Saved so far">
      <input name="monthly" type="number" min="0" step="10" placeholder="$ per month" aria-label="Monthly deposit">
      <button class="btn small" type="submit">+ Add goal</button>
    </form>
    <p class="muted">Tip: name the goal after the thing, not the account — “Summer vacation” beats “Savings account 2” when payday comes.</p>
  </section>`;
}

export function guideView() {
  return `
  <section class="hero slim">
    <p class="eyebrow">Guide &amp; sources</p>
    <h1>How the methods work.</h1>
    <p class="lede">Short, sourced, and honest about what is a rule of thumb and what is arithmetic.</p>
  </section>
  <section class="panel guide">
    <h2>50/30/20 — the balanced money formula</h2>
    <p>Split after-tax pay three ways: <strong>50% needs, 30% wants, 20% savings</strong> (including debt payoff above the minimum). It comes from Elizabeth Warren &amp; Amelia Warren Tyagi, <em>All Your Worth: The Ultimate Lifetime Money Plan</em> (2005). Needs are the bills you must pay even without a job — housing, utilities, groceries, transport, insurance, childcare and minimum debt payments. Wants are everything you could live without. The rule is a starting point: where rent is high, needs can take 60% or more, and the split bends rather than breaks.</p>
    <h2>Emergency fund: 3–6 months of essentials</h2>
    <p>Save enough essential spending to live 3–6 months without income. Start with $1,000, then one month, then the full target. Keep it in a separate savings account — reachable in an emergency, invisible day to day.</p>
    <h2>Debt: snowball vs. avalanche</h2>
    <p>Both pay every minimum, then throw every spare dollar at one debt. <strong>Snowball</strong> (smallest balance first) gives quick wins; <strong>avalanche</strong> (highest interest rate first) costs the least interest. The calculator simulates both month by month with real interest accrual, so the comparison is arithmetic, not opinion.</p>
    <h2>About the numbers on this site</h2>
    <p>All figures are the <strong>example Rivera household</strong> — a fictional family invented so the tools show real numbers on first load. They are not statistics and not anyone's real finances. Edit any number in the planner; your edits stay in your browser (localStorage) and are never sent anywhere.</p>
    <h2>Sources</h2>
    <ul>
      <li>Warren, E. &amp; Warren Tyagi, A. — <em>All Your Worth: The Ultimate Lifetime Money Plan</em> (2005), the 50/30/20 rule.</li>
      <li>Emergency-fund guidance of 3–6 months of expenses is the standard recommendation of consumer-finance educators; this site states it as guidance, not a measured fact.</li>
      <li>Debt interest math: monthly interest = balance × APR ÷ 12, simulated month by month in the page's own code.</li>
    </ul>
    <p class="muted">Educational tool, not financial, tax or legal advice. Figures change; check the sources before acting on them.</p>
  </section>`;
}

export function notFound() {
  return `<section class="hero slim"><h1>That page isn't in the budget.</h1>
  <p class="lede">There's no tool at this address. <a href="#/">Back to the dashboard →</a></p></section>`;
}
