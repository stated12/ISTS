import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { audit } from "@/lib/audit";
export const dynamic = "force-dynamic";
const q = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`; // also neutralises spreadsheet formula injection
export async function GET() {
  const s = await requireStaff("news", "write");
  const { data } = await supabaseAdmin().from("subscribers").select("email,name,confirmed_at").eq("status", "active").order("created_at");
  await audit(s, "subscribers.export", "subscribers");
  const csv = "email,name,confirmed_at\n" + (data ?? []).map((r) => [q(r.email), q(r.name ?? ""), q(r.confirmed_at ?? "")].join(",")).join("\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="subscribers.csv"', "Cache-Control": "no-store" } });
}
