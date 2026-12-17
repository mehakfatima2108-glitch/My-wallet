import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { pillInput, primaryPill, roundButton } from "@/components/wallet/ui";
import { PLANNER_SECTIONS } from "@/lib/planner";
import { cn } from "@/lib/utils";
import { addPlannerItem, plannerQuery } from "@/lib/wallet-data";

export function AddTaskButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Add task" className={roundButton}>
      <Plus className="size-6" strokeWidth={2.25} />
    </button>
  );
}

/** The "Task" popup. Without a section, the person picks which one the task goes in. */
export function TaskDialog({
  open,
  onOpenChange,
  section,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  section?: string;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [chosen, setChosen] = useState<string>(PLANNER_SECTIONS[0].slug);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!open) return;
    setName("");
    setProblem("");
  }, [open]);

  const add = useMutation({
    mutationFn: addPlannerItem,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: plannerQuery.queryKey });
      onOpenChange(false);
    },
    onError: () => setProblem("That didn't save. Try again."),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setProblem("Enter a name.");
      return;
    }
    add.mutate({ section: section ?? chosen, name: trimmed });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100vw-3rem)] rounded-[2rem] border-0 bg-card sm:max-w-sm">
        <form onSubmit={submit} className="space-y-4">
          <DialogTitle className="text-center text-3xl font-normal">Task</DialogTitle>
          <DialogDescription className="sr-only">Add a task to your planner.</DialogDescription>
          <input
            aria-label="Name"
            placeholder="Name"
            maxLength={80}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setProblem("");
            }}
            className={pillInput}
          />
          {section === undefined && (
            <div role="radiogroup" aria-label="Section" className="flex flex-wrap gap-2">
              {PLANNER_SECTIONS.map((option) => (
                <button
                  key={option.slug}
                  type="button"
                  role="radio"
                  aria-checked={chosen === option.slug}
                  onClick={() => setChosen(option.slug)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium",
                    chosen === option.slug ? "bg-primary text-primary-foreground" : "glass",
                  )}
                >
                  {option.title}
                </button>
              ))}
            </div>
          )}
          {problem && (
            <p role="alert" className="text-center text-destructive">
              {problem}
            </p>
          )}
          <button type="submit" disabled={add.isPending} className={cn(primaryPill, "h-12 w-full")}>
            Add
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
