import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Eye, EyeOff, HandCoins, type LucideIcon } from "lucide-react";
import { useMemo, useState } from "react";

import { BottomNav, WalletHeader } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";
import { balanceOf, CURRENCY_SYMBOL, formatMoney, monthTotals, todayKey } from "@/lib/wallet";
import { entriesQuery } from "@/lib/wallet-data";

export const Route = createFileRoute("/_authenticated/card")({
  head: () => pageHead("My Card", "Your MY WALLET card, balance and this month's spending."),
  component: MyCard,
});

function MyCard() {
  const { data: entries } = useSuspenseQuery(entriesQuery);
  const month = useMemo(() => todayKey().slice(0, 7), []);
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-6 pt-10 pb-36">
      <WalletHeader />

      <div
        role="img"
        aria-label="My Card"
        className="mt-8 flex aspect-[1.72] flex-col justify-between rounded-[1.75rem] bg-wallet-card p-6 text-wallet-card-foreground shadow-xl"
      >
        <div>
          <p className="text-2xl">My Card</p>
          <div className="mt-4 grid h-10 w-14 grid-cols-3 grid-rows-3 gap-px overflow-hidden rounded-lg bg-wallet-card-foreground/25 opacity-70">
            {Array.from({ length: 9 }, (_, index) => (
              <span key={index} className="bg-wallet-card" />
            ))}
          </div>
        </div>
        <div className="flex justify-end">
          <span className="size-11 rounded-full bg-wallet-card-foreground/15" />
          <span className="-ml-4 size-11 rounded-full bg-wallet-card-foreground/15" />
        </div>
      </div>

      <div className="mt-6 space-y-5">
        <AmountCard icon={HandCoins} label="Amount" amount={balanceOf(entries)} />
        <AmountCard
          icon={CalendarClock}
          label="Monthly spent"
          amount={monthTotals(entries, month).spent}
        />
      </div>
      <BottomNav />
    </main>
  );
}

function AmountCard({
  icon: Icon,
  label,
  amount,
}: {
  icon: LucideIcon;
  label: string;
  amount: number;
}) {
  const [hidden, setHidden] = useState(false);
  return (
    <section
      aria-label={label}
      className="glass grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-[2rem] p-4"
    >
      <span className="glass flex size-24 items-center justify-center rounded-3xl">
        <Icon className="size-14" strokeWidth={1.25} />
      </span>
      <div className="min-w-0">
        <p className="text-xl">{label}</p>
        <div className="mt-1 flex items-center gap-2">
          <p className="min-w-0 text-4xl tracking-tight break-words">
            {hidden ? `${CURRENCY_SYMBOL} ••••` : formatMoney(amount, true)}
          </p>
          <button
            type="button"
            onClick={() => setHidden((value) => !value)}
            aria-label={hidden ? `Show ${label}` : `Hide ${label}`}
            className="flex size-9 shrink-0 items-center justify-center rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
          >
            {hidden ? <Eye className="size-6" /> : <EyeOff className="size-6" />}
          </button>
        </div>
      </div>
    </section>
  );
}
