export type Operator = "+" | "−" | "×" | "÷";

/** Result of one sum; null when it cannot be worked out (dividing by zero). */
export function calculate(a: number, b: number, operator: Operator): number | null {
  let result: number;
  if (operator === "+") result = a + b;
  else if (operator === "−") result = a - b;
  else if (operator === "×") result = a * b;
  else {
    if (b === 0) return null;
    result = a / b;
  }
  // Trim floating-point noise such as 0.1 + 0.2 = 0.30000000000000004.
  return Number(result.toPrecision(12));
}
