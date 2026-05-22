"use client";

import { AddExpenseForm } from "@/components/add-expense-form";
import { CategoryBreakdown } from "@/components/category-breakdown";
import { ExpenseSummary } from "@/components/expense-summary";
import { RecentExpenses } from "@/components/recent-expenses";
import { ReceiptScanner } from "@/components/receipt-scanner";
import { useExpenses } from "@/hooks/use-expenses";

export function Dashboard() {
  const { expenses, addExpense } = useExpenses();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">Personal Expense Tracker</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Track your spending in MXN</p>
        </header>
        <div className="space-y-6">
          <ExpenseSummary expenses={expenses} />
          <CategoryBreakdown expenses={expenses} />
          <ReceiptScanner onAdd={addExpense} />
          <AddExpenseForm onAdd={addExpense} />
          <RecentExpenses expenses={expenses} />
        </div>
      </div>
    </div>
  );
}
