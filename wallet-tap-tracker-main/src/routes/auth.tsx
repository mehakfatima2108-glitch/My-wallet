import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";

import { BrandShell, pillInput, primaryPill } from "@/components/wallet/ui";
import { useRedirectIfSignedIn } from "@/hooks/use-redirect-if-signed-in";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Log in", "Log in to your MY WALLET account."),
  component: Login,
});

function Login() {
  useRedirectIfSignedIn();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "email=" + encodeURIComponent(email.trim()) + "&password=" + encodeURIComponent(password),
    });
    const text = await res.text();
    setBusy(false);
    if (text.trim() !== "SUCCESS") {
      setFailed(true);
      return;
    }
    localStorage.setItem("cpp_logged_in", "true");
    void navigate({ to: "/home", replace: true });
  }

  return (
    <BrandShell>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <input
          type="email"
          aria-label="Email"
          placeholder="Enter email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={pillInput}
        />
        <div>
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              aria-label="Password"
              placeholder="Enter password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFailed(false);
              }}
              aria-invalid={failed}
              aria-describedby={failed ? "login-error" : undefined}
              className={cn(
                pillInput,
                "pr-16",
                failed && "border-destructive bg-destructive/10 ring-3 ring-destructive/25",
              )}
            />
            <button
              type="button"
              onClick={() => setShow((value) => !value)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
            >
              {show ? <EyeOff className="size-6" /> : <Eye className="size-6" />}
            </button>
          </div>
          {failed && (
            <p id="login-error" role="alert" className="mt-2 text-destructive">
              Try again!
            </p>
          )}
        </div>
        <button type="submit" disabled={busy} className={cn(primaryPill, "w-full text-xl")}>
          Login
        </button>
        <p>
          <Link to="/forgot-password" className="text-muted-foreground underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </p>
      </form>
    </BrandShell>
  );
}
