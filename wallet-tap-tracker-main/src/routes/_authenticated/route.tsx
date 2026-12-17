import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  createFileRoute,
  redirect,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect } from "react";

import { primaryPill } from "@/components/wallet/ui";
import { entriesQuery, plannerQuery, profileQuery } from "@/lib/wallet-data";

// Everything under this folder needs a signed-in person. The session lives in the
// browser, so the check runs there (ssr: false).
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
    beforeLoad: () => {
    if (localStorage.getItem("cpp_logged_in") !== "true") {
      throw redirect({ to: "/auth" });
    }
  },
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(profileQuery),
      context.queryClient.ensureQueryData(entriesQuery),
      context.queryClient.ensureQueryData(plannerQuery),
    ]);
  },
  component: SignedInLayout,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

function SignedInLayout() {
  const { data: profile } = useSuspenseQuery(profileQuery);

  // The light or dark look follows the person's saved choice.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", profile.theme === "dark");
    return () => document.documentElement.classList.remove("dark");
  }, [profile.theme]);

  return <Outlet />;
}

function LoadError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-5 px-8 text-center">
      <h1 className="text-2xl font-bold">Your wallet didn't load</h1>
      <p className="text-lg">Check your connection and try again.</p>
      <button
        type="button"
        className={primaryPill}
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </button>
    </main>
  );
}

function Missing() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-5 px-8 text-center">
      <h1 className="text-2xl font-bold">Screen not found</h1>
      <Link to="/home" className={primaryPill}>
        Go to Home
      </Link>
    </main>
  );
}
