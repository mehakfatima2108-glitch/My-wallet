import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { supabase } from "@/integrations/supabase/client";

/** On the welcome and log-in screens: someone already signed in goes straight to Home. */
export function useRedirectIfSignedIn() {
  const navigate = useNavigate();
  useEffect(() => {
    let cancelled = false;
    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled && data.session) void navigate({ to: "/home", replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);
}
