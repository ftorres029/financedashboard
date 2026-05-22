import { getMonthComparison } from "@/lib/analytics";
import { formatCurrency, formatPercent, formatSignedCurrency } from "@/lib/format";
import type { Expense } from "@/lib/types";

type ExpenseSummaryProps = {
  expenses: Expense[];
};

export function ExpenseSummary({ expenses }: ExpenseSummaryProps) {
  const { currentTotal, diff, percentChange } = getMonthComparison(expenses);

  const diffColor =
    diff > 0 ? "text-red-600 dark:text-red-400" : diff < 0 ? "text-green-600 dark:text-green-400" : "text-zinc-500";

  const percentLabel =
    percentChange === null
      ? diff > 0
        ? "New spending"
        : "—"
      : formatSignedCurrency(diff) + ` (${formatPercent(Math.abs(percentChange))})`;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total this month</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight">{formatCurrency(currentTotal)}</p>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">vs last month</p>
        <p className={`mt-2 text-3xl font-semibold tracking-tight ${diffColor}`}>{percentLabel}</p>
      </div>
    </div>
  );
}
