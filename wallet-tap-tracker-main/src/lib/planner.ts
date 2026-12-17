export const PLANNER_SECTIONS = [
  { slug: "main-goal", title: "Main goal" },
  { slug: "monthly-tasks", title: "Monthly tasks" },
  { slug: "emergency-savings", title: "Savings for emergency situation" },
  { slug: "daily-tasks", title: "Daily tasks" },
] as const;

export function findPlannerSection(slug: string) {
  return PLANNER_SECTIONS.find((section) => section.slug === slug);
}
