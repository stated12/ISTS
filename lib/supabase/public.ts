import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON, SUPABASE_URL } from "./env";
import { supabaseConfigured } from "./env";

// Cookie-less anonymous client for public pages. Row Level Security limits it to published content.
export function supabasePublic() {
  if (!supabaseConfigured()) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: false, autoRefreshToken: false } });
}
