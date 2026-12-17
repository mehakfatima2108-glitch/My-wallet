import { Link, createFileRoute } from "@tanstack/react-router";

import { BrandShell } from "@/components/wallet/ui";
import { useRedirectIfSignedIn } from "@/hooks/use-redirect-if-signed-in";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead("Make your wallet digital", "Create your MY WALLET account or log in to see your balance."),
  component: Welcome,
});

function Welcome() {
  useRedirectIfSignedIn();
  return (
    <BrandShell>
      <Link
        to="/signup"
        className="glass flex h-20 w-full items-center justify-center rounded-full text-2xl font-semibold outline-hidden transition-transform focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.98]"
      >
        Create account
      </Link>
      <p className="mt-6 text-lg">
        Already have an account?{" "}
        <Link to="/auth" className="font-medium underline underline-offset-4">
          Log in
        </Link>
      </p>
    </BrandShell>
  );
}
