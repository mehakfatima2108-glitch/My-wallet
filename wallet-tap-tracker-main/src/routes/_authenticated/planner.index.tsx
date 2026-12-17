import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AddTaskButton, TaskDialog } from "@/components/wallet/planner";
import { BackButton, ToolScreen, glassPill } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";
import { PLANNER_SECTIONS } from "@/lib/planner";

export const Route = createFileRoute("/_authenticated/planner/")({
  head: () => pageHead("Planner", "Plan your goals, savings and tasks."),
  component: Planner,
});

function Planner() {
  const [adding, setAdding] = useState(false);
  return (
    <ToolScreen
      title="Planner"
      topLeft={<BackButton to="/home" />}
      topRight={<AddTaskButton onClick={() => setAdding(true)} />}
    >
      <nav aria-label="Planner sections" className="space-y-4">
        {PLANNER_SECTIONS.map((section) => (
          <Link
            key={section.slug}
            to="/planner/$section"
            params={{ section: section.slug }}
            className={`${glassPill} min-h-16 w-full text-center text-xl`}
          >
            {section.title}
          </Link>
        ))}
      </nav>
      <TaskDialog open={adding} onOpenChange={setAdding} />
    </ToolScreen>
  );
}
