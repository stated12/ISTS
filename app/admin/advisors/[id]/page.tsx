import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { AdvisorForm, type AdvisorRow } from "@/components/admin/AdvisorForm";
export const dynamic = "force-dynamic";
export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff("people", "write"); const { id } = await params; let a: AdvisorRow | null = null;
  if (id !== "new") { const { data } = await supabaseAdmin().from("advisors").select("*").eq("id", id).maybeSingle(); if (!data) notFound();
    a = { id: data.id, name: data.name, honours: data.honours ?? "", designation: data.designation ?? "", bio: data.bio ?? "", focus: (data.focus ?? []).join(", "), photo_url: data.photo_url ?? "", announcement_url: data.announcement_url ?? "", linkedin: data.linkedin ?? "", effective_from: data.effective_from ?? "", show_on_home_leadership: data.show_on_home_leadership, sort_order: data.sort_order, status: data.status, consent_confirmed: data.consent_confirmed }; }
  return <div className="space-y-4"><p className="text-sm"><Link href="/admin/advisors">← Advisors</Link></p><h1 className="text-3xl">{a ? a.name : "Add an advisor"}</h1><AdvisorForm a={a} /></div>;
}
