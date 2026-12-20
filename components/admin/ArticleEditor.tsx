"use client";
import { useActionState, useRef, useState, useTransition } from "react";
import { saveArticle, uploadArticleImage, deleteArticleImage, deleteArticle, type AMsg } from "@/app/admin/article-actions";
import { renderMarkdown } from "@/lib/markdown";
import { inputCls } from "./ActionForm";

type Img = { path: string; url: string };
export type EditorArticle = { id: string; title: string; subtitle: string; excerpt: string; body: string; cover_url: string; cover_alt: string; author_name: string; author_bio: string; tags: string; status: string; review_note: string; source_url: string; source_name: string };

async function shrink(file: File): Promise<File> {
  if (file.size < 700 * 1024 && /jpe?g|webp/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file); const max = 1600; const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], "image.jpg", { type: "image/jpeg" }) : file;
  } catch { return file; }
}

export function ArticleEditor({ article, images: initial, isEditor, canEdit, canDelete, defaultAuthor, authors = [] }: { article: EditorArticle | null; images: Img[]; isEditor: boolean; canEdit: boolean; canDelete: boolean; defaultAuthor: string; authors?: { slug: string; name: string }[] }) {
  const [s, run, pending] = useActionState(saveArticle, {} as AMsg);
  const a = article; const taRef = useRef<HTMLTextAreaElement>(null);
  const [body, setBody] = useState(a?.body ?? ""); const [cover, setCover] = useState(a?.cover_url ?? ""); const [preview, setPreview] = useState(false);
  const [imgs, setImgs] = useState<Img[]>(initial); const [msg, setMsg] = useState(""); const [busy, startUp] = useTransition();
  const status = a?.status ?? "draft"; const id = s.id || a?.id || "";
  const wrap = (before: string, after = before, ph = "text") => { const t = taRef.current; if (!t) return; const { selectionStart: x, selectionEnd: y } = t; const sel = body.slice(x, y) || ph; setBody(body.slice(0, x) + before + sel + after + body.slice(y)); setTimeout(() => { t.focus(); t.setSelectionRange(x + before.length, x + before.length + sel.length); }, 0); };
  const line = (prefix: string) => { const t = taRef.current; if (!t) return; const x = t.selectionStart; const st = body.lastIndexOf("\n", x - 1) + 1; setBody(body.slice(0, st) + prefix + body.slice(st)); setTimeout(() => t.focus(), 0); };
  const insert = (md: string) => { const t = taRef.current; const x = t?.selectionStart ?? body.length; setBody(body.slice(0, x) + md + body.slice(x)); };
  const link = () => { const u = window.prompt("Link address (https://…)", "https://"); if (!u || u === "https://") return; wrap("[", `](${u})`, "link text"); };
  const upload = (files: FileList | null, as: "insert" | "cover") => {
    const f = files?.[0]; if (!f) return; setMsg("Uploading…");
    startUp(async () => { const small = await shrink(f); const fd = new FormData(); fd.set("file", small); const r = await uploadArticleImage(fd);
      if (r.error || !r.url) { setMsg(r.error ?? "Upload failed."); return; }
      const path = r.url.split("/article-images/")[1] ?? ""; setImgs((l) => [{ path, url: r.url! }, ...l]); setMsg("Uploaded.");
      if (as === "cover") setCover(r.url); else insert(`\n\n![Describe the picture](${r.url})\n\n`); });
  };
  const del = (im: Img) => { if (!confirm("Delete this picture from storage? Articles using it will lose the image.")) return; startUp(async () => { const r = await deleteArticleImage(im.path); if (r.error) setMsg(r.error); else { setImgs((l) => l.filter((x) => x.path !== im.path)); if (cover === im.url) setCover(""); } }); };
  const btn = "min-h-11 rounded-md px-4 font-semibold disabled:opacity-60";
  return (<>
    <form action={run} className="space-y-5">
      <input type="hidden" name="id" value={id} /><input type="hidden" name="cover_url" value={cover} />
      {s.error && <div role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">{s.error}</div>}
      {s.notice && <div role="status" className="rounded-md border-l-4 border-[#2f7d4f] bg-[#e9f6ee] p-3 text-sm">{s.notice}</div>}
      {a?.review_note && (status === "changes_requested" || status === "rejected") && <div className="rounded-md border-l-4 border-gold bg-[#fff7e0] p-3 text-sm"><strong>Editor&apos;s note:</strong> {a.review_note}</div>}
      <fieldset disabled={!canEdit} className="space-y-4">
        <label className="block text-sm font-semibold">Title<input name="title" required maxLength={200} defaultValue={a?.title ?? ""} className={inputCls} /></label>
        <label className="block text-sm font-semibold">Subtitle (optional)<input name="subtitle" maxLength={300} defaultValue={a?.subtitle ?? ""} className={inputCls} /></label>
        {isEditor && authors.length > 0 && <label className="block text-sm font-semibold">Write on behalf of<select name="author_key" defaultValue="keep" className={inputCls}><option value="keep">{a ? "Keep current author" : "Myself"}</option>{a && <option value="me">Myself</option>}{authors.map((x) => <option key={x.slug} value={x.slug}>{x.name} (Strategic Advisor)</option>)}</select></label>}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Author name (as shown)<input name="author_name" required maxLength={120} defaultValue={a?.author_name ?? defaultAuthor} className={inputCls} /></label>
          <label className="block text-sm font-semibold">Tags (comma separated)<input name="tags" defaultValue={a?.tags ?? ""} placeholder="defence, policy, AI" className={inputCls} /></label>
        </div>
        <label className="block text-sm font-semibold">Author bio (1–2 lines)<textarea name="author_bio" maxLength={600} rows={2} defaultValue={a?.author_bio ?? ""} className={inputCls} /></label>
        {isEditor && <div className="rounded-lg border border-line bg-paper p-3"><p className="text-sm font-semibold">Original source (only if first published elsewhere)</p>
          <label className="mt-2 block text-sm">Link to the original article<input name="source_url" type="url" defaultValue={a?.source_url ?? ""} placeholder="https://…substack.com/p/…" className={inputCls} /></label>
          <label className="mt-2 block text-sm">Site name<input name="source_name" defaultValue={a?.source_name ?? ""} placeholder="Substack" className={inputCls} /></label>
          <p className="mt-1 text-xs text-slate">When set, the page shows your summary and a “Read the full article” button.</p></div>}
        <div className="rounded-lg border border-line bg-paper p-3">
          <p className="text-sm font-semibold">Cover picture</p>
          {cover && <img src={cover} alt="" className="mt-2 max-h-48 rounded" />}
          <div className="mt-2 flex flex-wrap items-center gap-3"><label className="cursor-pointer rounded-md border border-navy px-3 py-2 text-sm font-semibold">Upload cover<input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files, "cover")} /></label>{cover && <button type="button" onClick={() => setCover("")} className="text-sm underline">Remove cover</button>}</div>
          <label className="mt-2 block text-sm">Cover description (for screen readers)<input name="cover_alt" maxLength={200} defaultValue={a?.cover_alt ?? ""} className={inputCls} /></label>
        </div>
        <label className="block text-sm font-semibold">Summary (shown in lists; leave blank to auto-create)<textarea name="excerpt" maxLength={400} rows={2} defaultValue={a?.excerpt ?? ""} className={inputCls} /></label>
        <div>
          <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Formatting">
            {([["H", () => line("## ")], ["B", () => wrap("**")], ["I", () => wrap("*")], ["Link", link], ["Quote", () => line("> ")], ["List", () => line("- ")]] as [string, () => void][]).map(([l, f]) => <button key={l} type="button" onClick={f} className="min-h-10 min-w-10 rounded border border-slate/50 bg-white px-3 text-sm font-semibold">{l}</button>)}
            <label className="cursor-pointer rounded border border-navy bg-white px-3 py-2 text-sm font-semibold">Add picture<input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files, "insert")} /></label>
            <button type="button" onClick={() => setPreview(!preview)} className="ml-auto rounded border border-slate/50 px-3 py-2 text-sm">{preview ? "Edit" : "Preview"}</button>
          </div>
          {msg && <p role="status" className="mt-1 text-sm text-slate">{busy ? "Working…" : msg}</p>}
          <textarea ref={taRef} name="body" value={body} onChange={(e) => setBody(e.target.value)} rows={22} hidden={preview} className={`${inputCls} font-mono text-[15px] leading-relaxed`} aria-label="Article body" />
          {preview && <div className="prose-ists mt-2 min-h-60 rounded-md border border-line bg-white p-4" dangerouslySetInnerHTML={{ __html: renderMarkdown(body) || "<p>Nothing to preview yet.</p>" }} />}
          <p className="mt-1 text-xs text-slate">Format: ## heading, **bold**, *italic*, [text](https://link), ![caption](picture), &gt; quote, - list. Raw HTML is not allowed.</p>
        </div>
        {isEditor && (status === "submitted" || status === "published" || status === "changes_requested") && <label className="block text-sm font-semibold">Note to the author (required for “Request changes” or “Decline”)<textarea name="review_note" rows={2} maxLength={2000} className={inputCls} /></label>}
      </fieldset>
      {imgs.length > 0 && <details className="rounded-lg border border-line bg-paper p-3"><summary className="cursor-pointer text-sm font-semibold">My pictures ({imgs.length})</summary>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{imgs.map((im) => <li key={im.path} className="text-xs"><img src={im.url} alt="" className="h-24 w-full rounded object-cover" />
          <div className="mt-1 flex flex-wrap gap-x-2"><button type="button" className="underline" onClick={() => insert(`\n\n![Describe the picture](${im.url})\n\n`)}>Insert</button><button type="button" className="underline" onClick={() => setCover(im.url)}>Cover</button><button type="button" className="text-danger underline" onClick={() => del(im)}>Delete</button></div></li>)}</ul></details>}
      {canEdit && <div className="flex flex-wrap gap-3 border-t border-line pt-4">
        <button name="intent" value="save" disabled={pending} className={`${btn} border border-navy text-navy`}>{pending ? "Working…" : "Save"}</button>
        {(status === "draft" || status === "changes_requested") && <button name="intent" value="submit" disabled={pending} className={`${btn} bg-navy text-ivory`}>Submit for review</button>}
        {isEditor && <button name="intent" value="publish" disabled={pending} className={`${btn} bg-gold text-navy`}>{status === "published" ? "Save and keep published" : "Publish now"}</button>}
        {isEditor && status === "published" && <button name="intent" value="unpublish" disabled={pending} className={`${btn} border border-slate`}>Unpublish</button>}
        {isEditor && status === "submitted" && <button name="intent" value="changes" disabled={pending} className={`${btn} border border-navy`}>Request changes</button>}
        {isEditor && id && status !== "rejected" && <button name="intent" value="reject" disabled={pending} className={`${btn} border border-danger text-danger`}>Decline</button>}
      </div>}
      {!canEdit && <p className="text-sm text-slate">This article is {status === "submitted" ? "with the editors for review" : status} and cannot be edited by you right now.</p>}
    </form>
    {canDelete && id && <form action={deleteArticle} onSubmit={(e) => { if (!confirm("Delete this article permanently?")) e.preventDefault(); }} className="mt-4"><input type="hidden" name="id" value={id} /><button className="text-sm text-danger underline">Delete article</button></form>}
  </>);
}
