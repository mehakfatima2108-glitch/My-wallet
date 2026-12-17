import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Switch } from "@/components/ui/switch";
import { BottomNav, glassPill, pillInput, primaryPill } from "@/components/wallet/ui";
import { useSettings } from "@/hooks/use-settings";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/me")({
  head: () => pageHead("Me", "Your MY WALLET account details."),
  component: Me,
});

function Me() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { profile, save, saving, error } = useSettings();
  const [name, setName] = useState(profile.fullName);
  const [age, setAge] = useState(profile.age === null ? "" : String(profile.age));
  const [phone, setPhone] = useState(profile.phone);
  const [problem, setProblem] = useState("");

  const changed =
    name.trim() !== profile.fullName ||
    age.trim() !== (profile.age === null ? "" : String(profile.age)) ||
    phone.trim() !== profile.phone;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) return setProblem("Enter your name.");
    if (!/^\d{1,3}$/.test(age.trim()) || Number(age) < 1 || Number(age) > 120)
      return setProblem("Enter your age as a number.");
    if (!/^\+?[0-9 ]{7,16}$/.test(phone.trim())) return setProblem("Enter a valid phone number.");
    setProblem("");
    save({ full_name: name.trim(), age: Number(age), phone: phone.trim() });
  }

  async function logOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  const field = cn(pillInput, "h-13 text-xl");

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-6 pt-6 pb-36">
      <div className={cn(glassPill, "w-full justify-between")}>
        <label htmlFor="dark-mode">Light/dark mode</label>
        <Switch
          id="dark-mode"
          checked={profile.theme === "dark"}
          onCheckedChange={(checked) => save({ theme: checked ? "dark" : "light" })}
        />
      </div>
      <p className="mt-3 text-center text-4xl font-extrabold tracking-tight">MY WALLET</p>
      <h1 className={cn(glassPill, "mt-5 w-full text-xl")}>Me</h1>

      <form onSubmit={submit} noValidate className="glass mt-5 space-y-4 rounded-[2rem] p-4">
        <input aria-label="Name" placeholder="Name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={field} />
        <input aria-label="Age" placeholder="Age" inputMode="numeric" value={age} onChange={(event) => setAge(event.target.value)} className={field} />
        <input aria-label="Phone number" placeholder="Phone number" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className={field} />
        <input aria-label="Email address" placeholder="Email address" value={profile.email} readOnly className={cn(field, "text-muted-foreground")} />
        {(problem || error) && (
          <p role="alert" className="text-center text-destructive">
            {problem || "That change didn't save. Try again."}
          </p>
        )}
        {changed && (
          <button type="submit" disabled={saving} className={cn(primaryPill, "h-12 w-full")}>
            Save changes
          </button>
        )}
      </form>

      <button type="button" onClick={() => void logOut()} className={cn(glassPill, "mt-5 w-full font-semibold")}>
        Log out
      </button>
      <BottomNav />
    </main>
  );
}
