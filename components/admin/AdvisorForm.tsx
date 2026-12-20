"use client";
import { useActionState, useState, useTransition } from "react";
import { saveAdvisor, deleteAdvisor } from "@/app/admin/advisor-actions";
import { uploadArticleImage, type AMsg } from "@/app/admin/article-actions";
import { inputCls } from "./ActionForm";
export type AdvisorRow = { id: string; name: string; honours: string; designation: string; bio: string; focus: string; photo_url: string; announcement_url: string; linkedin: string; effective_from: string; show_on_home_leadership: boolean; sort_order: number; status: string; consent_confirmed: boolean };

async function prep(file: File, square: boolean): Promise<File> {
  try { const b = await createImageBitmap(file); const c = document.createElement("canvas");
    if (square) { const w = Math.min(b.width, 900), h = Math.round(w * 1.25), srcH = Math.min(b.height, Math.round(b.width * 1.25)); c.width = w; c.height = h; c.getContext("2d")!.drawImage(b, 0, 0, b.width, srcH, 0, 0, w, h); }
    else { const k = Math.min(1, 1400 / Math.max(b.width, b.height)); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height); }
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.88)); return blob ? new File([blob], "image.jpg", { type: "image/jpeg" }) : file; } catch { return file; }
}
export function AdvisorForm({ a }: { a: AdvisorRow | null }) {
  const [s, run, pending] = useActionState(saveAdvisor, {} as AMsg); const [photo, setPhoto] = useState(a?.photo_url ?? ""); const [ann, setAnn] = useState(a?.announcement_url ?? ""); const [msg, setMsg] = useState(""); const [busy, go] = useTransition();
  const up = (f: File | undefined, kind: "photo" | "ann") => { if (!f) return; setMsg("Uploading…"); go(async () => { const fd = new FormData(); fd.set("file", await prep(f, kind === "photo")); const r = await uploadArticleImage(fd); if (r.url) { kind === "photo" ? setPhoto(r.url) : setAnn(r.url); setMsg("Uploaded. Press Save."); } else setMsg(r.error ?? "Upload failed."); }); };
  return (<>
    <form action={run} className="max-w-xl space-y-4"><input type="hidden" name="id" value={a?.id ?? ""} /><input type="hidden" name="photo_url" value={photo} /><input type="hidden" name="announcement_url" value={ann} />
      {s.error && <div role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">{s.error}</div>}{s.notice && <div role="status" className="rounded-md border-l-4 border-[#2f7d4f] bg-[#e9f6ee] p-3 text-sm">{s.notice}</div>}
      <div className="flex items-center gap-4">{photo ? <img src={photo} alt="" className="h-24 w-24 rounded-full object-cover object-top" /> : <div className="h-24 w-24 rounded-full bg-line" />}<div><label className="cursor-pointer rounded-md border border-navy px-3 py-2 text-sm font-semibold">Upload portrait<input type="file" accept="image/*" className="sr-only" onChange={(e) => up(e.target.files?.[0], "photo")} /></label><p className="mt-1 text-xs text-slate">{busy ? "Working…" : msg || "Head and shoulders, portrait orientation."}</p></div></div>
      <label className="block text-sm font-semibold">Name (with rank/title)<input name="name" required defaultValue={a?.name ?? ""} placeholder="Lt Gen Full Name" className={inputCls} /></label>
      <label className="block text-sm font-semibold">Honours and degrees (optional)<input name="honours" defaultValue={a?.honours ?? ""} placeholder="PVSM, AVSM, VSM (Retd.)" className={inputCls} /></label>
      <label className="block text-sm font-semibold">Designation<input name="designation" defaultValue={a?.designation ?? ""} placeholder="Strategic Advisor · Organisation" className={inputCls} /></label>
      <label className="block text-sm font-semibold">About (a few lines, verified facts only)<textarea name="bio" rows={5} maxLength={1200} defaultValue={a?.bio ?? ""} className={inputCls} /></label>
      <label className="block text-sm font-semibold">Areas of counsel (comma separated)<input name="focus" defaultValue={a?.focus ?? ""} className={inputCls} /></label>
      <label className="block text-sm font-semibold">LinkedIn (optional)<input name="linkedin" defaultValue={a?.linkedin ?? ""} className={inputCls} /></label>
      <label className="block text-sm font-semibold">Effective from (leave empty if already serving)<input name="effective_from" type="date" defaultValue={a?.effective_from ?? ""} className={inputCls} /></label>
      <div className="rounded-lg border border-line bg-paper p-3"><p className="text-sm font-semibold">Appointment announcement picture (optional)</p>{ann && <img src={ann} alt="" className="mt-2 max-h-48 rounded" />}<div className="mt-2 flex items-center gap-3"><label className="cursor-pointer rounded-md border border-navy px-3 py-2 text-sm font-semibold">Upload picture<input type="file" accept="image/*" className="sr-only" onChange={(e) => up(e.target.files?.[0], "ann")} /></label>{ann && <button type="button" className="text-sm underline" onClick={() => setAnn("")}>Remove</button>}</div></div>
      <label className="block text-sm font-semibold">Display order (smaller shows first)<input name="sort_order" type="number" min={0} max={999} defaultValue={a?.sort_order ?? 100} className={inputCls} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="show_on_home_leadership" defaultChecked={a?.show_on_home_leadership} className="h-5 w-5" /> Show in the homepage &ldquo;Leadership&rdquo; row (next to the Founder)</label>
      <label className="block text-sm font-semibold">Status<select name="status" defaultValue={a?.status ?? "draft"} className={inputCls}><option value="draft">Draft (hidden)</option><option value="published">Published</option><option value="withdrawn">Withdrawn (hidden)</option></select></label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent_confirmed" defaultChecked={a?.consent_confirmed} className="mt-1 h-5 w-5" /> Written consent from this person to be listed has been received (required to publish).</label>
      <button disabled={pending} className="min-h-11 rounded-md bg-navy px-5 font-semibold text-ivory disabled:opacity-60">{pending ? "Saving…" : "Save advisor"}</button>
    </form>
    {a && <form action={deleteAdvisor} onSubmit={(e) => { if (!confirm("Delete this advisor permanently? Their articles stay online.")) e.preventDefault(); }} className="mt-6"><input type="hidden" name="id" value={a.id} /><button className="text-sm text-danger underline">Delete advisor</button></form>}
  </>);
}
