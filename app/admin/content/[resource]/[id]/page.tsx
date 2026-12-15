import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { byKey, type AField } from "@/lib/admin/resources";
import { can } from "@/lib/rbac";
import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { saveRecord, addCorrection } from "../../../actions";
export const dynamic = "force-dynamic";

function Field({ f, v }: { f: AField; v: any }) {
  const id = `f-${f.name}`;
  const label = <label htmlFor={id} className="block text-sm font-semibold">{f.label}{f.required ? " *" : ""}</label>;
  const help = f.help ? <p className="text-xs text-slate">{f.help}</p> : null;
  if (f.type === "checkbox") return <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" name={f.name} defaultChecked={!!v} className="h-5 w-5" />{f.label}</label>;
  if (f.type === "select") return <div>{label}<select id={id} name={f.name} defaultValue={v ?? ""} className={inputCls}>{!f.required && <option value="">(none)</option>}{f.options!.map((o) => <option key={o}>{o}</option>)}</select>{help}</div>;
  if (f.type === "textarea") return <div>{label}<textarea id={id} name={f.name} rows={5} defaultValue={v ?? ""} className={inputCls} />{help}</div>;
  if (f.type === "json") return <div>{label}<textarea id={id} name={f.name} rows={8} defaultValue={v == null ? "" : JSON.stringify(v, null, 2)} className={`${inputCls} font-mono text-sm`} />{help}</div>;
  if (f.type === "list") return <div>{label}<input id={id} name={f.name} defaultValue={Array.isArray(v) ? v.join(", ") : ""} className={inputCls} />{help}</div>;
  if (f.type === "date") return <div>{label}<input id={id} type="date" name={f.name} defaultValue={v ? String(v).slice(0, 10) : ""} className={inputCls} /></div>;
  if (f.type === "datetime") return <div>{label}<input id={id} type="datetime-local" name={f.name} defaultValue={v ? new Date(v).toISOString().slice(0, 16) : ""} className={inputCls} />{help}</div>;
  if (f.type === "number") return <div>{label}<input id={id} type="number" name={f.name} defaultValue={v ?? ""} className={inputCls} /></div>;
  return <div>{label}<input id={id} name={f.name} defaultValue={v ?? ""} className={inputCls} />{help}</div>;
}

export default async function Edit({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params; const def = byKey(resource); if (!def) notFound();
  const s = await requireStaff(def.resource, id === "new" ? "write" : "read");
  const db = supabaseAdmin();
  let rec: any = {}; const childText: Record<string, string> = {};
  if (id !== "new") {
    const { data } = await db.from(def.table).select("*").eq("id", id).single(); if (!data) notFound(); rec = data;
    for (const c of def.child ?? []) { const { data: rows } = await db.from(c.table).select("*").eq(c.fk, id).order(c.order ?? "created_at"); childText[c.table] = (rows ?? []).map(c.format).join("\n"); }
  } else { rec = { timezone: "Asia/Kolkata", status: "draft", licence: "All rights reserved unless stated", correction_channel: "Write to us via the contact page.", visibility: "private", maturity: "Not independently assessed" }; }
  const writable = can(s.roles, def.resource, "write");
  return (
    <div className="max-w-3xl"><h1 className="text-3xl">{id === "new" ? `New: ${def.label}` : String(rec[def.title] ?? def.label)}</h1>
      {def.publishStatuses && !can(s.roles, def.resource, "approve") && <p className="mt-2 rounded-md bg-[#fbf3de] p-3 text-sm">Your role can draft and submit for review, but cannot set {def.publishStatuses.map((x) => `“${x}”`).join(" or ")}.</p>}
      <div className="mt-6 rounded-lg border border-line bg-paper p-5">
        {writable ? (
          <ActionForm action={saveRecord} label="Save" className="space-y-5"><input type="hidden" name="_resource" value={def.key} /><input type="hidden" name="_id" value={id === "new" ? "" : id} />
            {def.fields.map((f) => <Field key={f.name} f={f} v={rec[f.name]} />)}
            {(def.child ?? []).map((c) => <div key={c.table}><label htmlFor={`c-${c.table}`} className="block text-sm font-semibold">{c.label}</label><textarea id={`c-${c.table}`} name={`_child_${c.table}`} rows={6} defaultValue={childText[c.table] ?? ""} className={`${inputCls} font-mono text-sm`} /><p className="text-xs text-slate">{c.help}</p></div>)}
          </ActionForm>
        ) : <p className="text-slate">Read-only for your role.</p>}
      </div>
      {def.key === "publications" && id !== "new" && can(s.roles, "publications", "approve") && (
        <section className="mt-8 rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Publish a correction, retraction or right of reply</h2>
          <ActionForm action={addCorrection} label="Publish notice"><input type="hidden" name="publication_id" value={id} /><select name="kind" aria-label="Kind" className={inputCls}><option value="correction">Correction</option><option value="right-of-reply">Right of reply</option><option value="retraction">Retraction</option></select><textarea name="notice" rows={3} aria-label="Notice" className={inputCls} /></ActionForm></section>)}
    </div>
  );
}
