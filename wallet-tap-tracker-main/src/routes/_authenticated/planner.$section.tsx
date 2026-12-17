import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AddTaskButton, TaskDialog } from "@/components/wallet/planner";
import { BackButton, ToolScreen, glassPill, pillInput, primaryPill } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";
import { findPlannerSection } from "@/lib/planner";
import { cn } from "@/lib/utils";
import { formatAmount, parseAmount } from "@/lib/wallet";
import { deletePlannerItem, plannerQuery, profileQuery, setPlannerAmount } from "@/lib/wallet-data";

export const Route = createFileRoute("/_authenticated/planner/$section")({
  head: () => pageHead("Planner", "Plan your goals, savings and tasks."),
  component: PlannerSection,
});

function PlannerSection() {
  const { section: slug } = Route.useParams();
  const section = findPlannerSection(slug);
  const queryClient = useQueryClient();
  const { data: planner } = useSuspenseQuery(plannerQuery);
  const { data: profile } = useSuspenseQuery(profileQuery);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState("");

  const refresh = () => queryClient.invalidateQueries({ queryKey: plannerQuery.queryKey });
  const saveAmount = useMutation({
    mutationFn: setPlannerAmount,
    onSuccess: async () => {
      await refresh();
      setDraft(null);
    },
    onError: () => setProblem("That didn't save. Try again."),
  });
  const remove = useMutation({ mutationFn: deletePlannerItem, onSettled: refresh });

  if (!section) {
    return (
      <ToolScreen title="Planner" topLeft={<BackButton to="/planner" />}>
        <p className="glass rounded-[2rem] p-6 text-center text-lg">That planner section doesn't exist.</p>
      </ToolScreen>
    );
  }

  const amount = planner.amounts.find((row) => row.section === slug)?.amount ?? 0;
  const items = planner.items.filter((item) => item.section === slug);

  function submit(event: FormEvent) {
    event.preventDefault();
    const text = (draft ?? "").trim();
    const value = text === "" || Number(text.replace(/,/g, "")) === 0 ? 0 : parseAmount(text);
    if (value === null) {
      setProblem("Enter an amount.");
      return;
    }
    setProblem("");
    saveAmount.mutate({ userId: profile.id, section: slug, amount: value });
  }

  return (
    <ToolScreen
      title="Planner"
      topLeft={<BackButton to="/planner" />}
      topRight={<AddTaskButton onClick={() => setAdding(true)} />}
    >
      <div className="glass flex flex-col items-center gap-6 rounded-[2.5rem] px-5 py-7">
        <h2 className={cn(glassPill, "text-center text-xl")}>{section.title}</h2>

        {draft === null ? (
          <button
            type="button"
            onClick={() => setDraft(amount === 0 ? "" : String(amount))}
            aria-label={`Amount ${formatAmount(amount, true)} rupees, change`}
            className="flex items-center gap-3 rounded-2xl outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span data-testid="planner-amount" className="text-6xl tracking-tight">
              {formatAmount(amount, true)}
            </span>
            <span className="glass rounded-full px-4 py-1.5">R.S</span>
          </button>
        ) : (
          <form onSubmit={submit} className="w-full space-y-3 text-center">
            <input
              autoFocus
              aria-label="Amount"
              placeholder="0.00"
              inputMode="decimal"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className={cn(pillInput, "text-center text-2xl")}
            />
            <button type="submit" disabled={saveAmount.isPending} className={cn(primaryPill, "h-12")}>
              Save amount
            </button>
          </form>
        )}
        {problem && (
          <p role="alert" className="text-destructive">
            {problem}
          </p>
        )}

        {items.length === 0 ? (
          <p className="text-center text-muted-foreground">No tasks yet. Tap + to add one.</p>
        ) : (
          <ul className="w-full space-y-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="glass grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-full py-1 pr-2 pl-6 text-xl"
              >
                <span className="min-w-0 break-words">{item.name}</span>
                <button
                  type="button"
                  onClick={() => remove.mutate(item.id)}
                  aria-label={`Delete ${item.name}`}
                  className="flex size-10 items-center justify-center rounded-full text-muted-foreground outline-hidden hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring"
                >
                  <X className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <TaskDialog open={adding} onOpenChange={setAdding} section={slug} />
    </ToolScreen>
  );
}
