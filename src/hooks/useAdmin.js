import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";

// admin = a signed-in Supabase Auth user. RLS decides what that user may write.
export function useAdmin() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  // returns an error message, or null on success
  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  }, []);

  const signOut = useCallback(() => supabase?.auth.signOut(), []);

  return { isAdmin: Boolean(session), signIn, signOut };
}
