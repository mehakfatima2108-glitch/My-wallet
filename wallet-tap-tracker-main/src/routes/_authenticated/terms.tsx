import { createFileRoute } from "@tanstack/react-router";

import { Screen } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/terms")({
  head: () => pageHead("Terms of Service", "The terms for using MY WALLET."),
  component: Terms,
});

const TERMS = [
  "Acceptance of Terms: By creating an account and using MY WALLET, you agree to comply with these terms and all applicable financial regulations.",
  "Account & Security: You are responsible for safeguarding your password, PIN, and device access. Notify support of any unauthorized activity.",
  "Transfers & Limits: Daily transaction limits and verification requirements apply to fund transfers, bill payments, and QR transactions.",
  "Prohibited Use: MY WALLET may not be used for unlawful transactions, fraud, or unauthorized commercial activity.",
];

function Terms() {
  return (
    <Screen title="Terms of Service" backTo="/about">
      <ol className="glass list-decimal space-y-6 rounded-[2rem] py-7 pr-6 pl-12 text-xl leading-snug">
        {TERMS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </Screen>
  );
}
