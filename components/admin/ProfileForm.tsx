"use client";
import { useActionState, useState, useTransition } from "react";
import { saveAuthorProfile, uploadArticleImage, type AMsg } from "@/app/admin/article-actions";
import { inputCls } from "./ActionForm";
import { SOCIALS, SOCIAL_LABEL } from "@/lib/article-rules";

async function square(file: File): Promise<File> {
  try { const b = await createImageBitmap(file); const n = Math.min(b.width, b.height); const out = 600; const c = document.createElement("canvas"); c.width = c.height = out;
    c.getContext("2d")!.drawImage(b, (b.width - n) / 2, (b.height - n) / 2, n, n, 0, 0, out, out);
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.88)); return blob ? new File([blob], "profile.jpg", { type: "image/jpeg" }) : file; } catch { return file; }
}
export type Prof = { display_name: string; bio: string; photo_url: string; linkedin: string; x: string; instagram: string; facebook: string; website: string };
export function ProfileForm({ p }: { p: Prof }) {
  const [s, run, pending] = useActionState(saveAuthorProfile, {} as AMsg); const [photo, setPhoto] = useState(p.photo_url); const [msg, setMsg] = useState(""); const [busy, go] = useTransition();
  const pick = (f?: File) => { if (!f) return; setMsg("Uploading…"); go(async () => { const fd = new FormData(); fd.set("file", await square(f)); const r = await uploadArticleImage(fd); if (r.url) { setPhoto(r.url); setMsg("Uploaded. Press Save profile."); } else setMsg(r.error ?? "Upload failed."); }); };
  return (
    <form action={run} className="max-w-xl space-y-4"><input type="hidden" name="photo_url" value={photo} />
      {s.error && <div role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">{s.error}</div>}
      {s.notice && <div role="status" className="rounded-md border-l-4 border-[#2f7d4f] bg-[#e9f6ee] p-3 text-sm">{s.notice}</div>}
      <div className="flex items-center gap-4">{photo ? <img src={photo} alt="" className="h-24 w-24 rounded-full object-cover" /> : <div className="h-24 w-24 rounded-full bg-line" aria-hidden="true" />}
        <div><label className="cursor-pointer rounded-md border border-navy px-3 py-2 text-sm font-semibold">Upload photo<input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} /></label>{photo && <button type="button" onClick={() => setPhoto("")} className="ml-3 text-sm underline">Remove</button>}<p className="mt-1 text-xs text-slate">{busy ? "Working…" : msg || "A clear face photo. It is cropped to a square."}</p></div></div>
      <label className="block text-sm font-semibold">Name<input name="display_name" required maxLength={120} defaultValue={p.display_name} className={inputCls} /></label>
      <label className="block text-sm font-semibold">About you (1–3 lines: role, organisation, expertise)<textarea name="bio" rows={3} maxLength={600} defaultValue={p.bio} className={inputCls} /></label>
      {SOCIALS.map((k) => <label key={k} className="block text-sm font-semibold">{SOCIAL_LABEL[k]} (optional)<input name={k} defaultValue={(p as any)[k]} placeholder={k === "website" ? "https://" : k === "x" || k === "instagram" ? "@handle or full link" : "Full profile link"} className={inputCls} /></label>)}
      <button disabled={pending} className="min-h-11 rounded-md bg-navy px-5 font-semibold text-ivory disabled:opacity-60">{pending ? "Saving…" : "Save profile"}</button>
    </form>
  );
}
