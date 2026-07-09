export type Transaction = {
  id: string;
  user_id: string;
  type: 'expense' | 'income';
  amount: number;
  category: string;
  note: string;
  date: string;
  created_at: string;
};

export type Bill = {
  id: string;
  user_id: string;
  icon: string;
  name: string;
  amount: number;
  due: string;
  created_at: string;
};

export type IncomeSource = {
  id: string;
  user_id: string;
  icon: string;
  name: string;
  amount: number;
  freq: string;
  created_at: string;
};

export type CategoryBudget = {
  id: string;
  user_id: string;
  category_key: string;
  budget: number;
};
