import { getCategoryBreakdown } from "@/lib/analytics";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { Expense } from "@/lib/types";

type CategoryBreakdownProps = {
  expenses: Expense[];
};

export function CategoryBreakdown({ expenses }: CategoryBreakdownProps) {
  const breakdown = getCategoryBreakdown(expenses);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold">Spending breakdown</h2>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">This month by category</p>
      <ul className="mt-6 space-y-4">
        {breakdown.map(({ category, total, percentage }) => (
          <li key={category}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="font-medium">{category}</span>
              <span className="text-zinc-500 dark:text-zinc-400">
                {formatCurrency(total)} · {formatPercent(percentage)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
