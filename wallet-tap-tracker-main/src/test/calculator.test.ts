import { describe, expect, it } from "vitest";
import { calculate } from "@/lib/calculator";

describe("calculator", () => {
  it("adds, subtracts, multiplies and divides", () => {
    expect(calculate(7, 5, "+")).toBe(12);
    expect(calculate(7, 5, "−")).toBe(2);
    expect(calculate(7, 5, "×")).toBe(35);
    expect(calculate(7, 2, "÷")).toBe(3.5);
    expect(calculate(0.1, 0.2, "+")).toBe(0.3);
  });

  it("has no answer when dividing by zero", () => {
    expect(calculate(7, 0, "÷")).toBeNull();
  });
});
