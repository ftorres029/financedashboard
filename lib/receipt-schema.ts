import { Type } from "@google/genai";
import { CATEGORIES, type Category, type NewExpense } from "@/lib/types";
import { isValidCategory } from "@/lib/analytics";
import { todayISO } from "@/lib/format";

export type Confidence = "high" | "medium" | "low";

export type ParsedReceipt = NewExpense & {
  merchant?: string;
  confidence?: Confidence;
};

export const RECEIPT_PROMPT = `You are a receipt parser for a personal expense tracker in Mexico (MXN currency).

Extract the following from the receipt image:
- amount: the final total paid in MXN (use the grand total, not subtotal or tax lines separately)
- category: classify the expense into exactly one of these categories: ${CATEGORIES.join(", ")}
- date: transaction date in YYYY-MM-DD format. If the date is unreadable, use today's date: ${todayISO()}
- description: a brief summary including the merchant/store name and what was purchased
- merchant: the store or business name (optional, if visible)
- confidence: your confidence in the extraction — "high", "medium", or "low"

Category guidelines:
- Food: restaurants, groceries, cafes, food delivery
- Transport: gas, parking, rideshare, public transit, tolls
- Shopping: retail stores, clothing, electronics, general merchandise
- Entertainment: movies, concerts, games, subscriptions, hobbies
- Bills: utilities, rent, insurance, phone, internet
- Other: anything that doesn't fit the above categories`;

export const receiptJsonSchema = {
  type: Type.OBJECT,
  properties: {
    amount: {
      type: Type.NUMBER,
      description: "Final total amount paid in MXN.",
    },
    category: {
      type: Type.STRING,
      enum: [...CATEGORIES],
      description: "Expense category.",
    },
    date: {
      type: Type.STRING,
      description: "Transaction date in YYYY-MM-DD format.",
    },
    description: {
      type: Type.STRING,
      description: "Brief summary with merchant and purchase details.",
    },
    merchant: {
      type: Type.STRING,
      description: "Store or business name.",
    },
    confidence: {
      type: Type.STRING,
      enum: ["high", "medium", "low"],
      description: "Confidence in the extraction.",
    },
  },
  required: ["amount", "category", "date", "description"],
  propertyOrdering: ["amount", "category", "date", "description", "merchant", "confidence"],
};

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(dateStr: string): boolean {
  if (!DATE_REGEX.test(dateStr)) return false;
  const date = new Date(dateStr + "T00:00:00");
  return !isNaN(date.getTime());
}

function normalizeCategory(value: unknown): Category {
  if (typeof value === "string" && isValidCategory(value)) {
    return value;
  }
  return "Other";
}

function normalizeConfidence(value: unknown): Confidence | undefined {
  if (value === "high" || value === "medium" || value === "low") {
    return value;
  }
  return undefined;
}

export function validateParsedReceipt(raw: unknown): ParsedReceipt {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid receipt data returned from AI.");
  }

  const data = raw as Record<string, unknown>;

  const amount = typeof data.amount === "number" ? data.amount : parseFloat(String(data.amount));
  if (isNaN(amount) || amount <= 0) {
    throw new Error("Could not determine a valid amount from the receipt.");
  }

  const category = normalizeCategory(data.category);

  const date =
    typeof data.date === "string" && isValidDate(data.date) ? data.date : todayISO();

  const description =
    typeof data.description === "string" ? data.description.trim() : "";

  const merchant =
    typeof data.merchant === "string" && data.merchant.trim()
      ? data.merchant.trim()
      : undefined;

  const confidence = normalizeConfidence(data.confidence);

  return {
    amount: Math.round(amount * 100) / 100,
    category,
    date,
    description: description || merchant || "Receipt expense",
    merchant,
    confidence,
  };
}
