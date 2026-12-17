import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react";
import { useMemo } from "react";

import { ToolScreen } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";
import { formatMoney, groupByDay, shiftDay, todayKey, type Entry } from "@/lib/wallet";
import { deleteEntry, entriesQuery } from "@/lib/wallet-data";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => pageHead("History", "Everything received and spent in your wallet."),
  component: History,
});

function dayLabel(date: string, today: string): string {
  if (date === today) return "Today";
  if (date === shiftDay(today, -1)) return "Yesterday";
  return format(parseISO(date), "EEE, d MMM");
}

function History() {
  const queryClient = useQueryClient();
  const { data: entries } = useSuspenseQuery(entriesQuery);
  const today = useMemo(() => todayKey(), []);
  const days = useMemo(() => groupByDay(entries), [entries]);
  const remove = useMutation({
    mutationFn: deleteEntry,
    onSettled: () => queryClient.invalidateQueries({ queryKey: entriesQuery.queryKey }),
  });

  return (
    <ToolScreen title="History" inlineBack="/transactions">
      {remove.isError && (
        <p role="alert" className="mb-4 text-center text-destructive">
          That entry couldn't be deleted. Try again.
        </p>
      )}
      {days.length === 0 ? (
        <p className="glass rounded-[2rem] p-6 text-center text-lg">
          Nothing here yet. Amounts you add on the Transaction screen are listed here.
        </p>
      ) : (
        <div className="space-y-6">
          {days.map(({ date, items }) => (
            <section key={date}>
              <h2 className="mb-2 px-2 text-sm font-semibold tracking-wider text-muted-foreground uppercase">
                {dayLabel(date, today)}
              </h2>
              <ul className="glass divide-y divide-border rounded-3xl">
                {items.map((entry) => (
                  <EntryRow key={entry.id} entry={entry} onDelete={() => remove.mutate(entry.id)} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </ToolScreen>
  );
}

function EntryRow({ entry, onDelete }: { entry: Entry; onDelete: () => void }) {
  const title = entry.note || entry.category;
  const income = entry.kind === "income";
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 p-3 pl-4">
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          income ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
        )}
      >
        {income ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium">{title}</p>
        {entry.note && <p className="truncate text-sm text-muted-foreground">{entry.category}</p>}
      </div>
      <p className={cn("font-semibold whitespace-nowrap", income ? "text-income" : "text-expense")}>
        {income ? "+" : "−"}
        {formatMoney(entry.amount)}
      </p>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${title} ${formatMoney(entry.amount)}`}
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-hidden transition-colors hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring"
      >
        <Trash2 className="size-4" />
      </button>
    </li>
  );
}
