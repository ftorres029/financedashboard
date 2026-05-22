export const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Bills",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Expense = {
  id: string;
  amount: number;
  category: Category;
  date: string;
  description: string;
};

export type CategoryBreakdown = {
  category: Category;
  total: number;
  percentage: number;
};

export type MonthComparison = {
  currentTotal: number;
  lastTotal: number;
  diff: number;
  percentChange: number | null;
};

export type NewExpense = Omit<Expense, "id">;
