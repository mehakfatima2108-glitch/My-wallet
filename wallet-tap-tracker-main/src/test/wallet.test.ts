import { describe, expect, it } from "vitest";
import { balanceOf, monthTotals, parseAmount, spendingByCategory, type Entry } from "@/lib/wallet";

const entries: Entry[] = [
  { id: "1", kind: "income", amount: 1000, category: "Salary", note: "", date: "2026-12-01" },
  { id: "2", kind: "expense", amount: 300, category: "Food", note: "", date: "2026-12-02" },
  { id: "3", kind: "expense", amount: 450, category: "Bills", note: "", date: "2026-12-03" },
  { id: "4", kind: "expense", amount: 100, category: "Food", note: "", date: "2026-11-28" },
];

describe("wallet", () => {
  it("balance is income minus spending", () => {
    expect(balanceOf(entries)).toBe(150);
  });

  it("month totals count only that month", () => {
    expect(monthTotals(entries, "2026-12")).toEqual({ income: 1000, spent: 750 });
    expect(monthTotals(entries, "2026-11")).toEqual({ income: 0, spent: 100 });
  });

  it("spending by category is for the month, biggest first", () => {
    expect(spendingByCategory(entries, "2026-12")).toEqual([
      { category: "Bills", amount: 450 },
      { category: "Food", amount: 300 },
    ]);
  });

  it("only accepts amounts above zero", () => {
    expect(parseAmount("1,250.5")).toBe(1250.5);
    expect(parseAmount("0")).toBeNull();
    expect(parseAmount("-5")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("")).toBeNull();
  });
});
