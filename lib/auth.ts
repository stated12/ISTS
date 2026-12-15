import "server-only";
import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase/server";
import { supabaseAdmin } from "./supabase/admin";
import { adminConfigured } from "./supabase/env";
import { can, type Action, type Resource } from "./rbac";

export type Staff = { id: string; email: string; roles: string[]; aal: string };

export async function getStaff(): Promise<Staff | null> {
  if (!adminConfigured()) return null;
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const { data: rows } = await supabaseAdmin().from("user_role_assignments").select("role").eq("user_id", user.id);
  const roles: string[] = [...new Set<string>((rows ?? []).map((r: { role: string }) => r.role))];
  if (!roles.length) return null;
  return { id: user.id, email: user.email ?? "", roles, aal: "aal1" };
}

// Server-side gate for every admin page and action. Hiding a link is not access control.
export async function requireStaff(resource?: Resource, action: Action = "read"): Promise<Staff> {
  const s = await getStaff();
  if (!s) redirect("/admin/login");
  if (resource && !can(s.roles, resource, action)) redirect("/admin?denied=1");
  return s;
}
