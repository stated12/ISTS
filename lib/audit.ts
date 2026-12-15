import "server-only";
import { headers } from "next/headers";
import { supabaseAdmin } from "./supabase/admin";
import { adminConfigured } from "./supabase/env";

export async function audit(actor: { id?: string | null; email?: string | null } | null, action: string, resource?: string, resourceId?: string, detail: Record<string, unknown> = {}) {
  if (!adminConfigured()) return;
  let ip: string | null = null;
  try { const h = await headers(); ip = (h.get("x-forwarded-for") || "").split(",")[0].trim() || null; } catch {}
  try { await supabaseAdmin().from("audit_logs").insert({ actor_id: actor?.id ?? null, actor_email: actor?.email ?? null, action, resource: resource ?? null, resource_id: resourceId ?? null, detail, ip }); } catch {}
}
