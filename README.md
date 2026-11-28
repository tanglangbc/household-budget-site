# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?ref=NVRADX&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/tanglangbc/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?ref=NVRADX&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/tanglangbc/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?ref=NVRADX&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**HomeBudget** — a household budget site that adds up: a monthly planner, a 50/30/20 calculator, an emergency-fund target, a debt payoff comparison (snowball vs. avalanche, simulated month by month), and savings-goal tracking. All math runs in your browser; nothing is uploaded.

## What it does

- **Dashboard** — take-home pay, planned spending, what's left over and the savings rate for the example household, plus the 50/30/20 target vs. actual spending and the biggest monthly expenses.
- **Monthly planner** — edit income and every expense, add or remove rows, search by name, filter by category and bucket (needs / wants / savings), sort by amount or name. Totals update live; your plan saves in the browser (localStorage) only.
- **50/30/20 calculator** — type any take-home pay and see the needs / wants / savings split, next to what the household actually spends and the difference. The rule is from Elizabeth Warren & Amelia Warren Tyagi, *All Your Worth* (2005).
- **Emergency fund** — set essential monthly spending and 3–6 months of cover; see the target, how much is saved, the gap, and the month you'll reach it at your deposit rate.
- **Debt payoff** — snowball vs. avalanche simulated month by month with real interest accrual (APR ÷ 12), minimum payments, and freed minimums rolling to the next debt. Shows months to debt-free, total interest, and the payoff order for each strategy.
- **Savings goals** — each goal's progress, months to reach it at the current deposit, and a button to log this month's deposit.
- **Guide & sources** — how each method works, where it comes from, and what is example data vs. arithmetic.

## About the numbers

Every figure is the **example Rivera household** — a fictional family invented so the tools show real numbers on first load ($6,400/month take-home pay, $5,813 planned spending). Nothing is presented as statistics or anyone's real finances. Edit any number in the planner; your edits stay in your browser and are never sent anywhere. Educational tool, not financial advice.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

The site is static files under `app/` with no build step and no network request: every script, stylesheet and byte of content is a file under `app/`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored library.
