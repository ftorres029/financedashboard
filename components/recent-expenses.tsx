import { sortExpensesByDate } from "@/lib/analytics";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Expense } from "@/lib/types";

type RecentExpensesProps = {
  expenses: Expense[];
};

export function RecentExpenses({ expenses }: RecentExpensesProps) {
  const sorted = sortExpensesByDate(expenses);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold">Recent expenses</h2>
      {sorted.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">No expenses yet. Add one above.</p>
      ) : (
        <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
          {sorted.map((expense) => (
            <li key={expense.id} className="flex items-center justify-between py-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {formatDate(expense.date)} · {expense.category}
                  {expense.description ? ` · ${expense.description}` : ""}
                </p>
              </div>
              <span className="ml-4 shrink-0 font-medium">{formatCurrency(expense.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
