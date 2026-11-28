// Real budget math. Every function here is pure: same inputs, same outputs.
// No network, no guessing — the page shows exactly what these compute.

export const money = (n) =>
  '$' + Math.round(n).toLocaleString('en-US');

export const moneyExact = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const pct = (part, whole) =>
  whole > 0 ? (100 * part) / whole : 0;

/** Sum one bucket (needs / wants / savings) of an expense list. */
export function bucketTotal(expenses, bucket) {
  return expenses
    .filter((e) => e.bucket === bucket)
    .reduce((sum, e) => sum + e.amount, 0);
}

export function totalExpenses(expenses) {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

/**
 * The 50/30/20 split of a monthly take-home pay.
 * Source: Elizabeth Warren & Amelia Warren Tyagi, "All Your Worth" (2005).
 */
export function fiftyThirtyTwenty(takeHomePay) {
  return {
    needs: takeHomePay * 0.5,
    wants: takeHomePay * 0.3,
    savings: takeHomePay * 0.2,
  };
}

/**
 * Emergency-fund target: essential monthly spending times a number of months.
 * Guidance commonly cited is 3–6 months of essential expenses.
 */
export function emergencyFundTarget(essentialMonthly, months) {
  return essentialMonthly * months;
}

/** Months of essential spending already covered by current savings. */
export function monthsCovered(saved, essentialMonthly) {
  return essentialMonthly > 0 ? saved / essentialMonthly : 0;
}

/** Months until a savings goal is reached at a fixed monthly deposit. */
export function monthsToGoal(target, saved, monthly) {
  const remaining = target - saved;
  if (remaining <= 0) return 0;
  if (monthly <= 0) return Infinity;
  return Math.ceil(remaining / monthly);
}

/** Calendar month/year reached after `months` months from today. */
export function monthYearFromNow(months) {
  if (!Number.isFinite(months)) return '—';
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Simulate paying off a list of debts with a fixed extra monthly payment.
 * strategy: 'snowball' pays the smallest balance first; 'avalanche' pays the
 * highest APR first. Each month every open debt accrues interest at APR/12,
 * then receives its minimum payment, and the extra payment (plus minimums
 * freed from paid-off debts) goes to the first open debt in strategy order.
 * Returns the payoff order, total months, total interest and a per-debt table.
 */
export function simulateDebtPayoff(debts, extraMonthly, strategy = 'snowball') {
  const order = [...debts].sort((a, b) =>
    strategy === 'avalanche' ? b.apr - a.apr : a.balance - b.balance,
  );
  const state = order.map((d) => ({ ...d, balance: d.balance, paidOffMonth: null }));
  const totalMin = debts.reduce((s, d) => s + d.minPayment, 0);
  let month = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  // Minimum payments freed by debts already paid off roll into next month's
  // extra pool — never spent twice in the month the debt is cleared.
  let rollover = 0;
  const MAX_MONTHS = 600;

  while (state.some((d) => d.balance > 0.005) && month < MAX_MONTHS) {
    month += 1;
    // Interest accrues on every open debt.
    for (const d of state) {
      if (d.balance <= 0) continue;
      const interest = (d.balance * d.apr) / 100 / 12;
      d.balance += interest;
      totalInterest += interest;
    }
    // Minimum payments on every open debt.
    for (const d of state) {
      if (d.balance <= 0) continue;
      const pay = Math.min(d.minPayment, d.balance);
      d.balance -= pay;
      totalPaid += pay;
      if (d.balance <= 0.005) {
        d.balance = 0;
        d.paidOffMonth = month;
        rollover += d.minPayment;
      }
    }
    // The extra payment, plus minimums freed in earlier months, goes to the
    // first open debt in strategy order.
    let extra = extraMonthly + rollover;
    for (const d of state) {
      if (extra <= 0) break;
      if (d.balance <= 0) continue;
      const pay = Math.min(extra, d.balance);
      d.balance -= pay;
      totalPaid += pay;
      extra -= pay;
      if (d.balance <= 0.005) {
        d.balance = 0;
        d.paidOffMonth = month;
        rollover += d.minPayment;
      }
    }
  }

  return {
    strategy,
    order: order.map((d) => d.name),
    months: month,
    debtFreeDate: monthYearFromNow(month),
    totalInterest,
    totalPaid,
    monthlyOutlay: totalMin + extraMonthly,
    payoffMonths: state.map((d) => ({ name: d.name, month: d.paidOffMonth ?? month })),
    finished: !state.some((d) => d.balance > 0.005),
  };
}

/** Compare snowball vs avalanche for the same debts and extra payment. */
export function compareDebtStrategies(debts, extraMonthly) {
  const snowball = simulateDebtPayoff(debts, extraMonthly, 'snowball');
  const avalanche = simulateDebtPayoff(debts, extraMonthly, 'avalanche');
  const interestSaved = snowball.totalInterest - avalanche.totalInterest;
  const monthsSaved = snowball.months - avalanche.months;
  return { snowball, avalanche, interestSaved, monthsSaved };
}
