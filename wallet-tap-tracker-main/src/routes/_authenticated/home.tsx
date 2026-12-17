import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Calculator,
  CalendarClock,
  Eye,
  EyeOff,
  HandCoins,
  QrCode,
} from "lucide-react";
import { useState } from "react";

import { BottomNav, WalletHeader } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";
import { balanceOf, CURRENCY_SYMBOL, formatMoney } from "@/lib/wallet";
import { entriesQuery } from "@/lib/wallet-data";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => pageHead("Home", "Your balance and everything you can do with your wallet."),
  component: Home,
});

const ring = "outline-hidden focus-visible:ring-3 focus-visible:ring-ring";
const smallPill = `bg-primary-gradient inline-flex h-11 items-center justify-center rounded-full px-4 font-medium text-primary-foreground ${ring}`;
const tile = `glass flex aspect-square w-full items-center justify-center rounded-3xl ${ring}`;

function Home() {
  const { data: entries } = useSuspenseQuery(entriesQuery);
  const [hidden, setHidden] = useState(false);

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-6 pt-10 pb-36">
      <WalletHeader />

      <section
        aria-label="Balance"
        className="glass mt-8 grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-[2rem] p-4"
      >
        <div className="flex min-w-0 flex-col justify-between gap-4 py-1 pl-1">
          <div>
            <p className="text-lg">Total Balance</p>
            <div className="mt-1 flex items-center gap-2">
              <p data-testid="balance" className="min-w-0 text-3xl font-bold tracking-tight break-words">
                {hidden ? `${CURRENCY_SYMBOL} ••••••` : formatMoney(balanceOf(entries))}
              </p>
              <button
                type="button"
                onClick={() => setHidden((value) => !value)}
                aria-label={hidden ? "Show balance" : "Hide balance"}
                className={`flex size-9 shrink-0 items-center justify-center rounded-full ${ring}`}
              >
                {hidden ? <Eye className="size-6" /> : <EyeOff className="size-6" />}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/transactions" search={{ new: "send" }} className={smallPill}>
              Send
            </Link>
            <Link to="/transactions" search={{ new: "bills" }} className={smallPill}>
              Pay Bills
            </Link>
          </div>
        </div>
        <Link
          to="/soon"
          className={`bg-primary-gradient flex w-28 flex-col items-center justify-center gap-2 rounded-3xl p-3 text-center leading-tight font-medium text-primary-foreground ${ring}`}
        >
          <QrCode className="size-12" strokeWidth={1.5} />
          Send &amp; Scan QR to Pay
        </Link>
      </section>

      <nav aria-label="Tools" className="mt-10 grid grid-cols-3 gap-4 text-center text-lg">
        <div>
          <Link to="/transactions" aria-label="Transaction" className={tile}>
            <HandCoins className="size-14" strokeWidth={1.25} />
          </Link>
          <p className="mt-2">Transaction</p>
        </div>
        <div>
          <Link to="/calculator" aria-label="Calculator" className={tile}>
            <Calculator className="size-14" strokeWidth={1.25} />
          </Link>
          <p className="mt-2">Calculator</p>
        </div>
        <div>
          <Link to="/planner" aria-label="Planner" className={tile}>
            <CalendarClock className="size-14" strokeWidth={1.25} />
          </Link>
          <p className="mt-2">Planner</p>
        </div>
      </nav>

      <BottomNav />
    </main>
  );
}
