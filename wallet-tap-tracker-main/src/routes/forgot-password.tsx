import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Screen, pillInput, primaryPill } from "@/components/wallet/ui";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/forgot-password")({
  head: () => pageHead("Forgot password", "Get a link to choose a new MY WALLET password."),
  component: ForgotPassword,
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState("busy");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setState(error ? "error" : "sent");
  }

  return (
    <Screen title="Forgot password" backTo="/auth">
      {state === "sent" ? (
        <p className="glass rounded-[2rem] p-7 text-center text-lg">
          If an account uses that email, a link to choose a new password is on its way.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4 text-center">
          <p className="text-lg">Enter your email and we'll send you a link to choose a new password.</p>
          <input
            type="email"
            required
            aria-label="Email"
            placeholder="Enter email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={pillInput}
          />
          {state === "error" && (
            <p role="alert" className="text-destructive">
              That didn't work. Check the email and try again.
            </p>
          )}
          <button type="submit" disabled={state === "busy"} className={`${primaryPill} w-full`}>
            Send link
          </button>
        </form>
      )}
    </Screen>
  );
}
