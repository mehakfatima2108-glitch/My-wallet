import { createFileRoute } from "@tanstack/react-router";

import { Screen, glassRow } from "@/components/wallet/ui";
import { useSettings } from "@/hooks/use-settings";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";
import { AUTO_LOCK_OPTIONS } from "@/lib/wallet";

export const Route = createFileRoute("/_authenticated/settings/auto-lock")({
  head: () => pageHead("App Auto-Lock Time", "Choose when MY WALLET locks itself."),
  component: AutoLock,
});

function AutoLock() {
  const { profile, save, error } = useSettings();
  return (
    <Screen title="App Auto-Lock Time" backTo="/settings">
      <div role="radiogroup" aria-label="App Auto-Lock Time" className="space-y-3.5">
        {AUTO_LOCK_OPTIONS.map((option) => {
          const selected = profile.autoLock === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => save({ auto_lock: option })}
              className={cn(glassRow, "grid-cols-[minmax(0,1fr)_auto] text-xl", selected && "font-bold")}
            >
              {option}
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border-2",
                  selected ? "border-primary" : "border-muted-foreground/40",
                )}
              >
                {selected && <span className="size-3.5 rounded-full bg-primary" />}
              </span>
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-4 text-center text-destructive">
          That change didn't save. Try again.
        </p>
      )}
    </Screen>
  );
}
