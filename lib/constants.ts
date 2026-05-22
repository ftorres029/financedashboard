export const STORAGE_KEY = "personal-finance:expenses";
export const CURRENCY = "MXN";
export const LOCALE = "es-MX";

export const INPUT_CLASS =
  "w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-500";

export const ALLOWED_RECEIPT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_RECEIPT_SIZE_BYTES = 4 * 1024 * 1024;
