import "server-only";
import { headers } from "next/headers";
import { createHash } from "node:crypto";
import { supabaseAdmin } from "./supabase/admin";

// Fixed-window limiter backed by the database. Returns true when the request is allowed.
export async function allow(scope: string, limit: number, windowMinutes = 60): Promise<boolean> {
  let ip = "unknown";
  try { const h = await headers(); ip = (h.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown"; } catch {}
  const hash = createHash("sha256").update(ip).digest("hex").slice(0, 24);
  const w = new Date(Math.floor(Date.now() / (windowMinutes * 60000)) * windowMinutes * 60000).toISOString();
  try {
    const { data, error } = await supabaseAdmin().rpc("bump_rate_limit", { p_bucket: `${scope}:${hash}`, p_window: w });
    if (error) return true; // fail open on infrastructure errors, never block legitimate users silently
    return (data as number) <= limit;
  } catch { return true; }
}
