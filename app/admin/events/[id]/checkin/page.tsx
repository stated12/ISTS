import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { checkIn } from "../../../growth-actions";
export const dynamic = "force-dynamic";
export default async function CheckIn({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff("events", "write"); const { id } = await params; const db = supabaseAdmin();
  const { data: ev } = await db.from("events").select("id,title").eq("id", id).maybeSingle(); if (!ev) notFound();
  const { data: regs } = await db.from("event_registrations").select("id,reference,name,organisation,status").eq("event_id", id).order("name");
  const { data: att } = await db.from("event_attendance").select("registration_id,attended").in("registration_id", (regs ?? []).map((r) => r.id).concat(["00000000-0000-0000-0000-000000000000"]));
  const here = new Set((att ?? []).filter((a) => a.attended).map((a) => a.registration_id));
  return (<div className="space-y-6"><h1 className="text-3xl">Check-in: {ev.title}</h1><p className="text-sm">Registered {regs?.length ?? 0} · Checked in {here.size}</p>
    <ActionForm action={checkIn} label="Check in"><input type="hidden" name="event" value={id} /><label htmlFor="ref" className="text-sm font-semibold">Registration reference</label><input id="ref" name="ref" className={inputCls} placeholder="ISTS-2026-XXXXXX" autoCapitalize="characters" /></ActionForm>
    <ul className="text-sm">{(regs ?? []).map((r) => <li key={r.id} className="border-b border-line/60 py-1.5">{here.has(r.id) ? "✓ " : "· "}{r.name} {r.organisation ? `(${r.organisation})` : ""} <span className="text-slate">{r.reference}</span></li>)}</ul></div>);
}
