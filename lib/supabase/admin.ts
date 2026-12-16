import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SERVICE_KEY } from "./env";

// Service-role client. Bypasses Row Level Security. Server code only, and only after
// the caller has been authorised in application code.
export function supabaseAdmin() {
  const key = SERVICE_KEY();
  if (!SUPABASE_URL || !key) throw new Error("Supabase service role is not configured");
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
