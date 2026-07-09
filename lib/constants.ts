export const CATEGORIES = [
  { key: 'food',      icon: '🍔', name: 'Restaurants',    budget: 150 },
  { key: 'grocery',   icon: '🛒', name: 'Groceries',      budget: 400 },
  { key: 'gas',       icon: '⛽', name: 'Gas & Transport', budget: 200 },
  { key: 'insurance', icon: '🛡️', name: 'Insurance',       budget: 600 },
  { key: 'health',    icon: '🌿', name: 'Health',          budget: 50  },
  { key: 'personal',  icon: '✂️', name: 'Personal Care',   budget: 60  },
  { key: 'business',  icon: '💼', name: 'Business',        budget: 100 },
  { key: 'misc',      icon: '📦', name: 'Other',           budget: 200 },
] as const;

export type CategoryKey = typeof CATEGORIES[number]['key'];

export const DEFAULT_BILLS = [
  { id: 'b1', icon: '🏠', name: 'Rent',                   amount: 2095,  due: '1st of month' },
  { id: 'b2', icon: '🚗', name: 'Car Payment',            amount: 414,   due: '2 × $207/month' },
  { id: 'b3', icon: '⛽', name: 'Fuel',                   amount: 600,   due: 'Ongoing' },
  { id: 'b4', icon: '🛡️', name: 'Insurance (Car + Home)', amount: 559,   due: 'Monthly' },
  { id: 'b5', icon: '📱', name: 'Subscriptions',          amount: 31.64, due: 'Monthly' },
  { id: 'b6', icon: '👕', name: 'Clothes',                amount: 50,    due: 'Monthly' },
  { id: 'b7', icon: '📦', name: 'Other Expenses',         amount: 500,   due: 'Monthly' },
  { id: 'b8', icon: '💳', name: 'Credit Cards',           amount: 1000,  due: 'Monthly' },
  { id: 'b9', icon: '👨‍👦', name: "Brother's Loan",        amount: 2000,  due: 'Monthly' },
];

export const DEFAULT_INCOME_SOURCES = [
  { id: 'i1', icon: '🚗', name: 'Uber / Rideshare',         amount: 3500, freq: 'Weekly deposits' },
  { id: 'i2', icon: '🏪', name: 'Costco Pay',               amount: 2000, freq: 'Bi-weekly' },
  { id: 'i3', icon: '💸', name: 'E-Transfers (Rezwan etc.)', amount: 600,  freq: 'Variable' },
];

export const EMOJIS = [
  '🏠','🚗','⛽','🛡️','📱','👕','📦','👨‍👦','💡','🌊',
  '🎓','💊','🐾','✈️','🎬','🍽️','🏋️','🧾','💳','🏪',
  '💼','🌿','✂️','🛒','🍔','💸','🎯','📊','🏦','💰',
];

export const COLORS = {
  bg:       '#0a0d14',
  surface:  '#111520',
  card:     '#181d2e',
  border:   '#252c45',
  accent:   '#5b8dee',
  accent2:  '#7c6aee',
  good:     '#3ecf7a',
  warn:     '#f5a623',
  danger:   '#e85c5c',
  text:     '#e4e8f5',
  muted:    '#5d6585',
};
