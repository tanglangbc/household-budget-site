// Example household data. Everything here is EXAMPLE data for the fictional
// Rivera household, shown so every tool has real figures on first load.
// A household edits its own numbers in the planner; edits are saved in
// localStorage and never leave the browser.

export const EXAMPLE_HOUSEHOLD = {
  name: 'The Rivera household',
  note: 'EXAMPLE household',
  monthlyTakeHomePay: 6400,
  members: 'Two adults, one child',
  currency: 'USD',
};

// Monthly expenses of the example household. bucket: needs | wants | savings.
export const EXAMPLE_EXPENSES = [
  { id: 'rent', name: 'Rent', category: 'Housing', bucket: 'needs', amount: 1850 },
  { id: 'groceries', name: 'Groceries', category: 'Food', bucket: 'needs', amount: 720 },
  { id: 'childcare', name: 'Childcare', category: 'Family', bucket: 'needs', amount: 600 },
  { id: 'transport', name: 'Bus pass + fuel', category: 'Transport', bucket: 'needs', amount: 310 },
  { id: 'insurance', name: 'Health + renters insurance', category: 'Insurance', bucket: 'needs', amount: 285 },
  { id: 'utilities', name: 'Electricity, water, internet', category: 'Housing', bucket: 'needs', amount: 240 },
  { id: 'phone', name: 'Mobile phones', category: 'Bills', bucket: 'needs', amount: 95 },
  { id: 'dining', name: 'Dining out & takeout', category: 'Food', bucket: 'wants', amount: 320 },
  { id: 'travel', name: 'Travel fund', category: 'Travel', bucket: 'wants', amount: 200 },
  { id: 'hobbies', name: 'Hobbies & books', category: 'Fun', bucket: 'wants', amount: 120 },
  { id: 'clothing', name: 'Clothing', category: 'Shopping', bucket: 'wants', amount: 110 },
  { id: 'gym', name: 'Gym membership', category: 'Health', bucket: 'wants', amount: 65 },
  { id: 'streaming', name: 'Streaming subscriptions', category: 'Fun', bucket: 'wants', amount: 48 },
  { id: 'retirement', name: 'Retirement (401(k))', category: 'Savings', bucket: 'savings', amount: 400 },
  { id: 'emergency-save', name: 'Emergency fund deposit', category: 'Savings', bucket: 'savings', amount: 300 },
  { id: 'extra-debt', name: 'Extra debt payment', category: 'Savings', bucket: 'savings', amount: 150 },
];

// Debts of the example household. apr is the annual rate in percent.
export const EXAMPLE_DEBTS = [
  { id: 'card', name: 'Credit card', balance: 2400, apr: 24.99, minPayment: 65 },
  { id: 'auto', name: 'Auto loan', balance: 8500, apr: 6.9, minPayment: 215 },
  { id: 'student', name: 'Student loan', balance: 5200, apr: 4.5, minPayment: 95 },
];

// Savings goals of the example household.
export const EXAMPLE_GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 15000, saved: 4200, monthly: 300, icon: '🛟' },
  { id: 'car', name: 'Next car down payment', target: 6000, saved: 1750, monthly: 200, icon: '🚗' },
  { id: 'vacation', name: 'Summer vacation', target: 2400, saved: 900, monthly: 150, icon: '🏖️' },
  { id: 'christmas', name: 'Holiday gifts', target: 800, saved: 320, monthly: 80, icon: '🎁' },
];

export const BUCKETS = {
  needs: { label: 'Needs', share: 0.5, hint: 'Rent, groceries, utilities, transport, insurance, minimum debt payments' },
  wants: { label: 'Wants', share: 0.3, hint: 'Dining out, streaming, hobbies, travel, upgrades' },
  savings: { label: 'Savings & extra debt payoff', share: 0.2, hint: 'Emergency fund, retirement, goals, paying debt above the minimum' },
};

export const CATEGORIES = ['Housing', 'Food', 'Transport', 'Bills', 'Insurance', 'Family', 'Health', 'Fun', 'Travel', 'Shopping', 'Savings', 'Other'];
