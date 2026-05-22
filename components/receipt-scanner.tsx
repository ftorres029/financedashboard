"use client";

import { FormEvent, useRef, useState } from "react";
import { ALLOWED_RECEIPT_MIME_TYPES, INPUT_CLASS, MAX_RECEIPT_SIZE_BYTES } from "@/lib/constants";
import { CATEGORIES, type Category, type NewExpense } from "@/lib/types";
import type { ParsedReceipt } from "@/lib/receipt-schema";

type ReceiptScannerProps = {
  onAdd: (expense: NewExpense) => void;
};

type Step = "upload" | "loading" | "review";

const ACCEPT = ALLOWED_RECEIPT_MIME_TYPES.join(",");

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      if (!base64) {
        reject(new Error("Failed to read file."));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

export function ReceiptScanner({ onAdd }: ReceiptScannerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("upload");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<ParsedReceipt | null>(null);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("Food");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  function reset() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setStep("upload");
    setPreviewUrl(null);
    setSelectedFile(null);
    setParsed(null);
    setAmount("");
    setCategory("Food");
    setDate("");
    setDescription("");
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_RECEIPT_MIME_TYPES.includes(file.type as (typeof ALLOWED_RECEIPT_MIME_TYPES)[number])) {
      setError("Unsupported file type. Use JPEG, PNG, or WebP.");
      return;
    }

    if (file.size > MAX_RECEIPT_SIZE_BYTES) {
      setError("File is too large. Maximum size is 4 MB.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleScan() {
    if (!selectedFile) {
      setError("Select a receipt image first.");
      return;
    }

    setError("");
    setStep("loading");

    try {
      const base64 = await fileToBase64(selectedFile);

      const res = await fetch("/api/receipt/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64, mimeType: selectedFile.type }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error ?? "Failed to scan receipt.");
      }

      const data = json.data as ParsedReceipt;
      setParsed(data);
      setAmount(String(data.amount));
      setCategory(data.category);
      setDate(data.date);
      setDescription(data.description);
      setStep("review");
    } catch (err) {
      setStep("upload");
      setError(err instanceof Error ? err.message : "Failed to scan receipt.");
    }
  }

  function handleConfirm(e: FormEvent) {
    e.preventDefault();
    setError("");

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }

    try {
      onAdd({
        amount: parsedAmount,
        category,
        date,
        description,
      });
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add expense.");
    }
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold">Scan receipt</h2>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Upload a receipt photo and AI will extract the expense details.
      </p>

      {step === "upload" && (
        <div className="mt-4 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT}
            onChange={handleFileSelect}
            className="hidden"
          />

          {previewUrl ? (
            <div className="flex flex-col gap-4 sm:flex-row">
              <img
                src={previewUrl}
                alt="Receipt preview"
                className="h-40 w-auto max-w-full rounded-lg border border-zinc-200 object-contain dark:border-zinc-700"
              />
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleScan}
                  className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                  Scan receipt
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  Choose different file
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-dashed border-zinc-300 px-4 py-8 text-sm font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
            >
              Upload receipt (JPEG, PNG, or WebP)
            </button>
          )}

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
      )}

      {step === "loading" && (
        <div className="mt-6 flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-600 dark:border-t-zinc-100" />
          Reading receipt...
        </div>
      )}

      {step === "review" && parsed && (
        <form onSubmit={handleConfirm} className="mt-4 space-y-4">
          {parsed.confidence === "low" && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
              Low confidence — please double-check the amount and category.
            </p>
          )}

          <div className="flex flex-col gap-4 sm:flex-row">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Receipt preview"
                className="h-40 w-auto max-w-full shrink-0 rounded-lg border border-zinc-200 object-contain dark:border-zinc-700"
              />
            )}
            <div className="grid flex-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Amount (MXN)
                </span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={INPUT_CLASS}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Category
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className={INPUT_CLASS}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Date
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={INPUT_CLASS}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Description
                </span>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
            </div>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Add expense
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Scan another
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
