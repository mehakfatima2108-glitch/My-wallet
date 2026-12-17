import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Screen, pillInput, primaryPill } from "@/components/wallet/ui";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("New password", "Choose a new password for your MY WALLET account."),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 6) return setError("Password needs at least 6 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError("This link has expired. Ask for a new one from the log-in screen.");
      return;
    }
    void navigate({ to: "/home", replace: true });
  }

  return (
    <Screen title="New password" backTo="/auth">
      <form onSubmit={submit} noValidate className="space-y-4 text-center">
        <input
          type="password"
          aria-label="New password"
          placeholder="New password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError("");
          }}
          className={pillInput}
        />
        <input
          type="password"
          aria-label="Confirm password"
          placeholder="Confirm password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => {
            setConfirm(event.target.value);
            setError("");
          }}
          className={pillInput}
        />
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={`${primaryPill} w-full`}>
          Save password
        </button>
      </form>
    </Screen>
  );
}
