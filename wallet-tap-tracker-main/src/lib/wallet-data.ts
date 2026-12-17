import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Entry, EntryKind } from "./wallet";

export const profileQuery = queryOptions({
  queryKey: ["profile"],
  queryFn: async () => {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) throw new Error("Not signed in");
    const { data, error } = await supabase
      .from("profiles")
      .select("full_name, age, phone, location_access, auto_lock, theme")
      .eq("id", user.id)
      .maybeSingle();
    if (error) throw error;
    const theme: "light" | "dark" = data?.theme === "dark" ? "dark" : "light";
    return {
      id: user.id,
      email: user.email ?? "",
      joinedYear: user.created_at.slice(0, 4),
      fullName: data?.full_name ?? "",
      age: data?.age ?? null,
      phone: data?.phone ?? "",
      locationAccess: data?.location_access ?? false,
      autoLock: data?.auto_lock ?? "2 minutes",
      theme,
    };
  },
});

export const entriesQuery = queryOptions({
  queryKey: ["entries"],
  queryFn: async (): Promise<Entry[]> => {
    const { data, error } = await supabase
      .from("transactions")
      .select("id, kind, amount, category, note, date")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data.map((row) => {
      const kind: EntryKind = row.kind === "income" ? "income" : "expense";
      return {
        id: row.id,
        kind,
        amount: Number(row.amount),
        category: row.category,
        note: row.note,
        date: row.date,
      };
    });
  },
});

export async function addEntry(entry: Omit<Entry, "id">) {
  const { error } = await supabase.from("transactions").insert(entry);
  if (error) throw error;
}

export async function deleteEntry(id: string) {
  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) throw error;
}

export async function updateSettings(
  userId: string,
  patch: {
    location_access?: boolean;
    auto_lock?: string;
    theme?: "light" | "dark";
    full_name?: string;
    age?: number | null;
    phone?: string;
  },
) {
  const { error } = await supabase.from("profiles").update(patch).eq("id", userId);
  if (error) throw error;
}

export const plannerQuery = queryOptions({
  queryKey: ["planner"],
  queryFn: async () => {
    const [sections, items] = await Promise.all([
      supabase.from("planner_sections").select("section, amount"),
      supabase.from("planner_items").select("id, section, name").order("created_at"),
    ]);
    if (sections.error) throw sections.error;
    if (items.error) throw items.error;
    return {
      amounts: sections.data.map((row) => ({ section: row.section, amount: Number(row.amount) })),
      items: items.data,
    };
  },
});

export async function setPlannerAmount(input: { userId: string; section: string; amount: number }) {
  const { error } = await supabase
    .from("planner_sections")
    .upsert(
      { user_id: input.userId, section: input.section, amount: input.amount },
      { onConflict: "user_id,section" },
    );
  if (error) throw error;
}

export async function addPlannerItem(input: { section: string; name: string }) {
  const { error } = await supabase.from("planner_items").insert(input);
  if (error) throw error;
}

export async function deletePlannerItem(id: string) {
  const { error } = await supabase.from("planner_items").delete().eq("id", id);
  if (error) throw error;
}
