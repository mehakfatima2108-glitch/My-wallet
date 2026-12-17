import { Link, createFileRoute } from "@tanstack/react-router";
import { Wallet } from "lucide-react";

import { Chevron, Screen, glassRow } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/about")({
  head: () => pageHead("About the App", "About MY WALLET, its terms and privacy policy."),
  component: About,
});

function About() {
  return (
    <Screen title="About the App" backTo="/settings">
      <div className="glass flex flex-col items-center rounded-[2rem] px-6 py-10">
        <Wallet className="size-28" strokeWidth={1} />
        <p className="mt-4 text-3xl font-extrabold tracking-tight">MY WALLET</p>
        <p className="mt-1 text-lg">Version 1.0.0</p>
      </div>
      <div className="mt-8 space-y-3.5">
        <Link to="/terms" className={`${glassRow} grid-cols-[minmax(0,1fr)_auto] text-xl`}>
          Terms of Service <Chevron />
        </Link>
        <Link to="/privacy" className={`${glassRow} grid-cols-[minmax(0,1fr)_auto] text-xl`}>
          Privacy Policy <Chevron />
        </Link>
      </div>
    </Screen>
  );
}
