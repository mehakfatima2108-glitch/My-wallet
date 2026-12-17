import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, CreditCard, House, Settings, SunMoon, User } from "lucide-react";
import type { ReactNode } from "react";

import { useSettings } from "@/hooks/use-settings";
import { cn } from "@/lib/utils";

const focusRing = "outline-hidden focus-visible:ring-3 focus-visible:ring-ring";

export const pillInput = cn(
  "glass h-14 w-full rounded-full px-7 text-lg text-foreground placeholder:text-foreground/70",
  focusRing,
);

export const primaryPill = cn(
  "bg-primary-gradient inline-flex h-14 items-center justify-center rounded-full px-8 text-lg font-semibold text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-60",
  focusRing,
);

export const glassRow = cn(
  "glass grid min-h-18 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-3xl px-5 py-4 text-left text-lg",
  focusRing,
);

export type BackTarget =
  | "/"
  | "/auth"
  | "/home"
  | "/settings"
  | "/about"
  | "/transactions"
  | "/planner";

/** An inner screen: back arrow, uppercase title, then the content. */
export function Screen({
  title,
  backTo,
  children,
}: {
  title: string;
  backTo: BackTarget;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-6 pt-8 pb-12">
      <Link
        to={backTo}
        aria-label="Back"
        className={cn("-ml-2 inline-flex size-11 items-center justify-center rounded-full", focusRing)}
      >
        <ArrowLeft className="size-8" strokeWidth={2.25} />
      </Link>
      <h1 className="mt-3 mb-7 text-center text-[1.7rem] leading-tight font-extrabold tracking-tight uppercase">
        {title}
      </h1>
      {children}
    </main>
  );
}

export function Chevron() {
  return <ChevronRight className="size-5 shrink-0" strokeWidth={2.25} />;
}

const tabs = [
  { to: "/home", label: "Home", icon: House },
  { to: "/card", label: "My Card", icon: CreditCard },
  { to: "/me", label: "Me", icon: User },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 px-6 pb-5"
    >
      <div className="glass mx-auto grid max-w-md grid-cols-3 gap-1 rounded-[2rem] p-2">
        {tabs.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={cn(
              "flex flex-col items-center gap-1 rounded-3xl py-2.5 text-sm font-medium data-[status=active]:bg-primary-gradient data-[status=active]:text-primary-foreground",
              focusRing,
            )}
          >
            <Icon className="size-7" strokeWidth={1.75} />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/** Welcome-style layout: name on top, content in the middle, tagline at the bottom. */
export function BrandShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-between gap-12 px-8 py-16 text-center">
      <h1 className="text-5xl font-extrabold tracking-tight">MY WALLET</h1>
      <div className="w-full">{children}</div>
      <p className="text-3xl leading-tight font-semibold">Make your wallet digital!</p>
    </main>
  );
}

export const glassPill = cn(
  "glass inline-flex min-h-12 items-center justify-center rounded-full px-6 py-2 text-lg",
  focusRing,
);

const roundButton = cn("glass flex size-12 shrink-0 items-center justify-center rounded-full", focusRing);

export function BackButton({ to }: { to: BackTarget }) {
  return (
    <Link to={to} aria-label="Back" className={roundButton}>
      <ArrowLeft className="size-6" strokeWidth={2.25} />
    </Link>
  );
}

export { roundButton };

/** Home and My Card header: the name with the settings and light/dark buttons. */
export function WalletHeader() {
  const { profile, save } = useSettings();
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <h1 className="truncate text-4xl font-extrabold tracking-tight">MY WALLET</h1>
      <div className="glass flex items-center gap-1 rounded-full p-1.5">
        <Link
          to="/settings"
          aria-label="Settings"
          className={cn("flex size-10 items-center justify-center rounded-full", focusRing)}
        >
          <Settings className="size-7" strokeWidth={1.75} />
        </Link>
        <button
          type="button"
          aria-label={profile.theme === "dark" ? "Switch to light look" : "Switch to dark look"}
          onClick={() => save({ theme: profile.theme === "dark" ? "light" : "dark" })}
          className={cn("flex size-10 items-center justify-center rounded-full", focusRing)}
        >
          <SunMoon className="size-7" strokeWidth={1.75} />
        </button>
      </div>
    </header>
  );
}

/**
 * A tool screen: optional corner buttons, the MY WALLET heading, the screen
 * name in a pill (with the back arrow beside it when inlineBack is set), and the bottom bar.
 */
export function ToolScreen({
  title,
  inlineBack,
  topLeft,
  topRight,
  children,
}: {
  title: string;
  inlineBack?: BackTarget;
  topLeft?: ReactNode;
  topRight?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-6 pt-6 pb-36">
      <div className="flex min-h-12 items-center justify-between gap-3">
        <div>{topLeft}</div>
        <div>{topRight}</div>
      </div>
      <p className="mt-2 text-center text-4xl font-extrabold tracking-tight">MY WALLET</p>
      {inlineBack ? (
        <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <BackButton to={inlineBack} />
          <h1 className={cn(glassPill, "justify-start text-xl")}>{title}</h1>
        </div>
      ) : (
        <div className="mt-4 text-center">
          <h1 className={cn(glassPill, "text-xl")}>{title}</h1>
        </div>
      )}
      <div className="mt-6">{children}</div>
      <BottomNav />
    </main>
  );
}
