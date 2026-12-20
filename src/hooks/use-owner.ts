import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export type OwnerState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "owner"; email: string }
  | { status: "not-owner"; email: string };

/**
 * Who is using the editor. The first account to sign in becomes the site owner; the database
 * decides this, and every save is checked there again.
 */
export function useOwner(): OwnerState {
  const [state, setState] = useState<OwnerState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    let lastUser: string | null | undefined;

    const resolve = async (userId: string | null, email: string) => {
      if (userId === lastUser) return;
      lastUser = userId;
      if (!userId) {
        setState({ status: "signed-out" });
        return;
      }
      const { data, error } = await supabase.rpc("claim_site_owner");
      if (!active) return;
      setState({ status: !error && data === true ? "owner" : "not-owner", email });
    };

    void supabase.auth.getSession().then(({ data }) => {
      if (active) void resolve(data.session?.user.id ?? null, data.session?.user.email ?? "");
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      // Deferred: calling the backend inside this callback can deadlock the auth client.
      setTimeout(() => {
        if (active) void resolve(session?.user.id ?? null, session?.user.email ?? "");
      }, 0);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return state;
}
