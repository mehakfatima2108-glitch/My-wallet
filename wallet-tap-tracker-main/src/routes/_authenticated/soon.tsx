import { createFileRoute } from "@tanstack/react-router";
import { Hourglass } from "lucide-react";

import { Screen } from "@/components/wallet/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/soon")({
  head: () => pageHead("Not ready yet", "This part of MY WALLET is still being built."),
  component: Soon,
});

function Soon() {
  return (
    <Screen title="Not ready yet" backTo="/home">
      <div className="glass flex flex-col items-center gap-4 rounded-[2rem] px-6 py-10 text-center text-lg">
        <Hourglass className="size-14" strokeWidth={1.25} />
        <p>This part of MY WALLET is still being built.</p>
      </div>
    </Screen>
  );
}
