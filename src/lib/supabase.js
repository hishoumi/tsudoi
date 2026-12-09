import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasSupabaseEnv = Boolean(url && anonKey);

// admin writes are authorised by a real Supabase Auth session (JWT) checked in RLS
export const supabase = hasSupabaseEnv ? createClient(url, anonKey) : null;
