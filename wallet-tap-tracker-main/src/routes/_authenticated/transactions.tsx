import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { ToolScreen, glassPill, pillInput } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";
import { balanceOf, formatAmount, parseAmount, todayKey, type EntryKind } from "@/lib/wallet";
import { addEntry, entriesQuery } from "@/lib/wallet-data";

type Mode = "send" | "bills";

export const Route = createFileRoute("/_authenticated/transactions")({
  validateSearch: (search: Record<string, unknown>): { new?: Mode } => {
    const value = search["new"];
    return value === "send" || value === "bills" ? { new: value } : {};
  },
  head: () => pageHead("Transaction", "Add money you received or spent."),
  component: Transaction,
});

const MODES = {
  send: { title: "Send", button: "Send", category: "Sent", note: "To (optional)" },
  bills: { title: "Pay Bills", button: "Pay", category: "Bills", note: "Bill name (optional)" },
} as const;

function Transaction() {
  const queryClient = useQueryClient();
  const mode = Route.useSearch().new;
  const { data: entries } = useSuspenseQuery(entriesQuery);
  const today = useMemo(() => todayKey(), []);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null);

  const save = useMutation({
    mutationFn: addEntry,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: entriesQuery.queryKey });
      setAmount("");
      setNote("");
      setMessage({ text: "Saved.", bad: false });
    },
    onError: () => setMessage({ text: "That didn't save. Try again.", bad: true }),
  });

  function record(kind: EntryKind, category: string) {
    const value = parseAmount(amount);
    if (value === null) {
      setMessage({ text: "Enter an amount above zero.", bad: true });
      return;
    }
    save.mutate({ kind, amount: value, category, note: note.trim(), date: today });
  }

  const action = cn(glassPill, "w-full disabled:opacity-60");

  return (
    <ToolScreen
      title={mode ? MODES[mode].title : "Transaction"}
      inlineBack="/home"
      topRight={
        <Link to="/history" className={glassPill}>
          History
        </Link>
      }
    >
      <div className="glass space-y-4 rounded-[2rem] p-4">
        <input
          aria-label="Amount"
          placeholder="Add the amount"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            setMessage(null);
          }}
          className={pillInput}
        />
        {mode && (
          <input
            aria-label={MODES[mode].note}
            placeholder={MODES[mode].note}
            maxLength={60}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className={pillInput}
          />
        )}
        <div className={cn("glass grid gap-2 rounded-full p-2", mode ? "grid-cols-1" : "grid-cols-2")}>
          {mode ? (
            <button
              type="button"
              disabled={save.isPending}
              onClick={() => record("expense", MODES[mode].category)}
              className={action}
            >
              {MODES[mode].button}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={save.isPending}
                onClick={() => record("income", "Received")}
                className={action}
              >
                Received
              </button>
              <button
                type="button"
                disabled={save.isPending}
                onClick={() => record("expense", "Spent")}
                className={action}
              >
                Spent
              </button>
            </>
          )}
        </div>
        {message && (
          <p
            role={message.bad ? "alert" : "status"}
            className={cn("text-center", message.bad && "text-destructive")}
          >
            {message.text}
          </p>
        )}
      </div>

      <section aria-label="Amount remaining" className="glass mt-5 rounded-[2rem] px-6 py-5">
        <p className="text-xl">Amount remaining</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <p data-testid="remaining" className="min-w-0 text-5xl tracking-tight break-words">
            {balanceOf(entries) < 0 ? "-" : ""}
            {formatAmount(balanceOf(entries), true)}
          </p>
          <span className="glass rounded-full px-4 py-1 text-sm">R.S</span>
        </div>
      </section>
    </ToolScreen>
  );
}
