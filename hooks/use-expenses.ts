"use client";

import { useCallback, useSyncExternalStore } from "react";
import { isValidCategory } from "@/lib/analytics";
import { loadExpenses, saveExpenses } from "@/lib/storage";
import type { Expense, NewExpense } from "@/lib/types";

const EMPTY_EXPENSES: Expense[] = [];
const listeners = new Set<() => void>();

let cachedExpenses: Expense[] = EMPTY_EXPENSES;

function refreshCache() {
  cachedExpenses = loadExpenses();
}

function subscribe(callback: () => void) {
  refreshCache();
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function notify() {
  refreshCache();
  listeners.forEach((listener) => listener());
}

function getSnapshot(): Expense[] {
  return cachedExpenses;
}

function getServerSnapshot(): Expense[] {
  return EMPTY_EXPENSES;
}

export function useExpenses() {
  const expenses = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addExpense = useCallback((data: NewExpense) => {
    if (!data.amount || data.amount <= 0) {
      throw new Error("Amount must be greater than zero.");
    }
    if (!isValidCategory(data.category)) {
      throw new Error("Invalid category.");
    }
    if (!data.date) {
      throw new Error("Date is required.");
    }

    const expense: Expense = {
      id: crypto.randomUUID(),
      amount: data.amount,
      category: data.category,
      date: data.date,
      description: data.description.trim(),
    };

    const next = [...loadExpenses(), expense];
    saveExpenses(next);
    notify();

    return expense;
  }, []);

  return { expenses, addExpense, loaded: true };
}
