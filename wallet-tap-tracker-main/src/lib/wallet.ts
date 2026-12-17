export type EntryKind = "income" | "expense";

export interface Entry {
  id: string;
  kind: EntryKind;
  amount: number;
  category: string;
  note: string;
  /** Day the money moved, as YYYY-MM-DD. */
  date: string;
}

export const CURRENCY_SYMBOL = "Rs.";

/** "45,670"; with decimals "45,670.00". */
export function formatAmount(amount: number, decimals = false): string {
  return Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

export function formatMoney(amount: number, decimals = false): string {
  return `${amount < 0 ? "-" : ""}${CURRENCY_SYMBOL} ${formatAmount(amount, decimals)}`;
}

/** Reads what the user typed; null unless it is an amount above zero. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/,/g, "").trim();
  if (cleaned === "") return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100) / 100;
}

function signed(entry: Entry): number {
  return entry.kind === "income" ? entry.amount : -entry.amount;
}

/** Balance is everything earned minus everything spent. */
export function balanceOf(entries: readonly Entry[]): number {
  return entries.reduce((sum, entry) => sum + signed(entry), 0);
}

/** Income and spending for one month, given as YYYY-MM. */
export function monthTotals(entries: readonly Entry[], month: string) {
  let income = 0;
  let spent = 0;
  for (const entry of entries) {
    if (!entry.date.startsWith(month)) continue;
    if (entry.kind === "income") income += entry.amount;
    else spent += entry.amount;
  }
  return { income, spent };
}

/** Spending per category for one month, biggest first. */
export function spendingByCategory(entries: readonly Entry[], month: string) {
  const totals = new Map<string, number>();
  for (const entry of entries) {
    if (entry.kind !== "expense" || !entry.date.startsWith(month)) continue;
    totals.set(entry.category, (totals.get(entry.category) ?? 0) + entry.amount);
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

/** Entries grouped by day, newest day first. */
export function groupByDay(entries: readonly Entry[]) {
  const days = new Map<string, Entry[]>();
  for (const entry of entries) {
    const list = days.get(entry.date);
    if (list) list.push(entry);
    else days.set(entry.date, [entry]);
  }
  return [...days.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, items]) => ({ date, items }));
}

export function todayKey(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function shiftDay(date: string, days: number): string {
  const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export const AUTO_LOCK_OPTIONS = [
  "Immediately",
  "30 seconds",
  "1 minute",
  "2 minutes",
  "5 minutes",
  "Never",
] as const;

/** "2 minutes" becomes "2 min" for tight rows. */
export function shortAutoLock(value: string): string {
  return value.replace(/ minutes?$/, " min").replace(/ seconds$/, " sec");
}
