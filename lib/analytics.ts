import { CATEGORIES, type Category, type CategoryBreakdown, type Expense, type MonthComparison } from "./types";

function isInMonth(dateStr: string, year: number, month: number): boolean {
  const d = new Date(dateStr + "T00:00:00");
  return d.getFullYear() === year && d.getMonth() === month;
}

function getMonthExpenses(expenses: Expense[], year: number, month: number): Expense[] {
  return expenses.filter((e) => isInMonth(e.date, year, month));
}

function sumAmounts(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getMonthComparison(expenses: Expense[], now = new Date()): MonthComparison {
  const year = now.getFullYear();
  const month = now.getMonth();

  const currentTotal = sumAmounts(getMonthExpenses(expenses, year, month));

  const lastMonthDate = new Date(year, month - 1, 1);
  const lastTotal = sumAmounts(
    getMonthExpenses(expenses, lastMonthDate.getFullYear(), lastMonthDate.getMonth()),
  );

  const diff = currentTotal - lastTotal;
  const percentChange = lastTotal === 0 ? null : (diff / lastTotal) * 100;

  return { currentTotal, lastTotal, diff, percentChange };
}

export function getCategoryBreakdown(expenses: Expense[], now = new Date()): CategoryBreakdown[] {
  const monthExpenses = getMonthExpenses(expenses, now.getFullYear(), now.getMonth());
  const monthTotal = sumAmounts(monthExpenses);

  return CATEGORIES.map((category) => {
    const total = sumAmounts(monthExpenses.filter((e) => e.category === category));
    const percentage = monthTotal === 0 ? 0 : (total / monthTotal) * 100;
    return { category, total, percentage };
  });
}

export function sortExpensesByDate(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => b.date.localeCompare(a.date));
}

export function isValidCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}
