import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Screen, pillInput, primaryPill } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/signup")({
  head: () => pageHead("Create account", "Create your MY WALLET account."),
  component: Signup,
});

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    age: "",
    phone: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const set = (key: keyof typeof form) => (event: { target: { value: string } }) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setError("");
  };

  function problem(): string {
    const age = Number(form.age);
    if (form.name.trim().length < 2) return "Enter your name.";
    if (!/^\d{1,3}$/.test(form.age.trim()) || age < 1 || age > 120) return "Enter your age as a number.";
    if (!/^\+?[0-9 ]{7,16}$/.test(form.phone.trim())) return "Enter a valid phone number.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Enter a valid email.";
    if (form.password.length < 6) return "Password needs at least 6 characters.";
    if (form.password !== form.confirm) return "The two passwords don't match.";
    return "";
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const issue = problem();
    if (issue) {
      setError(issue);
      return;
    }
      setBusy(true);
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body:
        "name=" + encodeURIComponent(form.name.trim()) +
        "&age=" + encodeURIComponent(form.age.trim()) +
        "&phone=" + encodeURIComponent(form.phone.trim()) +
        "&email=" + encodeURIComponent(form.email.trim()) +
        "&password=" + encodeURIComponent(form.password),
    });
    const text = await res.text();
    setBusy(false);
    if (text.trim() !== "OK") {
      setError("Signup failed. Try again!");
      return;
    }
    localStorage.setItem("cpp_logged_in", "true");
    void navigate({ to: "/home", replace: true });
  }

  if (sentTo) {
    return (
      <Screen title="Check your email" backTo="/">
        <div className="glass rounded-[2rem] p-7 text-center text-lg">
          <p>
            We sent a link to <span className="font-semibold break-all">{sentTo}</span>. Open it to
            confirm your account, then log in.
          </p>
          <Link to="/auth" className={`${primaryPill} mt-6`}>
            Log in
          </Link>
        </div>
      </Screen>
    );
  }

  return (
    <Screen title="Create account" backTo="/">
      <form onSubmit={submit} noValidate className="glass space-y-4 rounded-[2.5rem] p-6">
        <input aria-label="Name" placeholder="Name" autoComplete="name" value={form.name} onChange={set("name")} className={pillInput} />
        <input aria-label="Age" placeholder="Age" inputMode="numeric" value={form.age} onChange={set("age")} className={pillInput} />
        <input aria-label="Phone number" placeholder="Phone number" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={pillInput} />
        <input aria-label="Email" placeholder="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} className={pillInput} />
        <input aria-label="Password" placeholder="Password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} className={pillInput} />
        <input aria-label="Confirm password" placeholder="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} className={pillInput} />
        {error && (
          <p role="alert" className="text-center text-destructive">
            {error}
          </p>
        )}
        <div className="pt-2 text-center">
          <button type="submit" disabled={busy} className={`${primaryPill} min-w-44`}>
            Create
          </button>
        </div>
      </form>
    </Screen>
  );
}
