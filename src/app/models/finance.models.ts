
export interface User {
  id?: string;
  fullName: string;
  email: string;
  currency: string;
}

export interface Transaction {
  id?: string;
  userId: string;
  type: 'income' | 'expense';
  title: string;
  amount: number;
  category: string;
  date: string;
  isRecurring: boolean;
  notes?: string;
}

export interface Budget {
  id?: string;
  userId: string;
  month: string;
  category: string;
  limitAmount: number;
}

export interface SavingsGoal {
  id?: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
}

export const EXPENSE_CATEGORIES: string[] = [
  'Rent',
  'Food',
  'Transport',
  'Entertainment',
  'Bills',
  'Shopping',
  'Other'
];

export const INCOME_CATEGORIES: string[] = [
  'Salary',
  'Freelance',
  'Investment',
  'Business',
  'Other'
];
