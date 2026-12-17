import { createFileRoute } from "@tanstack/react-router";
import { Delete } from "lucide-react";
import { useState } from "react";

import { ToolScreen } from "@/components/wallet/ui";
import { calculate, type Operator } from "@/lib/calculator";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/calculator")({
  head: () => pageHead("Calculator", "A quick calculator inside your wallet."),
  component: CalculatorScreen,
});

const key =
  "glass flex h-16 items-center justify-center rounded-3xl text-3xl outline-hidden focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.97]";

function CalculatorScreen() {
  const [display, setDisplay] = useState("0");
  const [stored, setStored] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [fresh, setFresh] = useState(true);

  function clear() {
    setDisplay("0");
    setStored(null);
    setOperator(null);
    setFresh(true);
  }

  function digit(value: string) {
    if (fresh || display === "Error") {
      setDisplay(value === "." ? "0." : value);
      setFresh(false);
      return;
    }
    if (value === "." && display.includes(".")) return;
    if (display.length >= 12) return;
    setDisplay(display === "0" && value !== "." ? value : display + value);
  }

  /** Works out the pending sum; null when there is none or it failed. */
  function settle(): number | null {
    if (display === "Error") return null;
    const current = Number(display);
    if (operator === null || stored === null || fresh) return current;
    return calculate(stored, current, operator);
  }

  function choose(next: Operator) {
    const value = settle();
    if (value === null) {
      clear();
      setDisplay("Error");
      return;
    }
    setStored(value);
    setDisplay(String(value));
    setOperator(next);
    setFresh(true);
  }

  function equals() {
    if (operator === null || stored === null || display === "Error") return;
    const value = calculate(stored, Number(display), operator);
    clear();
    setDisplay(value === null ? "Error" : String(value));
  }

  // With no clear key in the design, deleting a finished answer starts over.
  function backspace() {
    if (fresh || display === "Error") return clear();
    setDisplay(display.length > 1 ? display.slice(0, -1) : "0");
  }

  const digitKey = (value: string, extra = "") => (
    <button type="button" key={value} onClick={() => digit(value)} className={cn(key, extra)}>
      {value}
    </button>
  );
  const operatorKey = (value: Operator) => (
    <button
      type="button"
      onClick={() => choose(value)}
      aria-pressed={operator === value && fresh}
      className={cn(key, operator === value && fresh && "bg-primary text-primary-foreground")}
    >
      {value}
    </button>
  );

  return (
    <ToolScreen title="Calculator" inlineBack="/home">
      <output
        aria-label="Result"
        data-testid="calc-display"
        className="glass block overflow-hidden rounded-3xl px-6 py-6 text-right text-5xl tracking-tight text-ellipsis"
      >
        {fresh && display === "0" && operator === null ? "0.00" : display}
      </output>
      <div className="mt-5 grid grid-cols-4 gap-3">
        {["1", "2", "3"].map((value) => digitKey(value))}
        <button type="button" onClick={backspace} aria-label="Delete" className={key}>
          <Delete className="size-7" strokeWidth={1.75} />
        </button>
        {["4", "5", "6"].map((value) => digitKey(value))}
        {operatorKey("×")}
        {["7", "8", "9"].map((value) => digitKey(value))}
        {operatorKey("−")}
        {operatorKey("+")}
        {digitKey("0")}
        <button type="button" onClick={equals} aria-label="Equals" className={key}>
          =
        </button>
        {digitKey(".")}
      </div>
    </ToolScreen>
  );
}
