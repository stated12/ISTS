import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can } from "@/lib/rbac";
import { ARTICLE_STATUS_LABEL, type ArticleStatus } from "@/lib/article-rules";
import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { inviteWriter, importExternal } from "../article-actions";
import { TEAM } from "@/lib/content/team";
export const dynamic = "force-dynamic";
export const metadata = { title: "Articles" };
const MSG: Record<string, string> = { submit: "Submitted for review. The editors have been notified.", publish: "Published.", changes: "Sent back to the author.", reject: "Declined.", unpublish: "Unpublished and moved to drafts.", delete: "Deleted." };
export default async function Articles({ searchParams }: { searchParams: Promise<{ done?: string; error?: string; f?: string }> }) {
  const s = await requireStaff("articles"); const { done, error, f } = await searchParams; const editor = can(s.roles, "articles", "approve"); const db = supabaseAdmin();
  let q = db.from("articles").select("id,slug,title,author_name,author_id,status,updated_at,published_at").order("updated_at", { ascending: false }).limit(200);
  if (!editor) q = q.eq("author_id", s.id); if (f && f in ARTICLE_STATUS_LABEL) q = q.eq("status", f);
  const { data } = await q; const list = data ?? [];
  const views: Record<string, number> = {}; if (list.length) { const { data: v } = await db.from("article_views_daily").select("article_id,views").in("article_id", list.map((x: any) => x.id)); for (const r of v ?? []) views[r.article_id] = (views[r.article_id] ?? 0) + r.views; }
  const { data: advOpts } = editor ? await db.from("advisors").select("slug,name").eq("status", "published").order("sort_order") : { data: [] };
  const waiting = editor ? list.filter((x: any) => x.status === "submitted").length : 0;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">{editor ? "Articles" : "My articles"}</h1><div className="flex gap-3"><Link href="/admin/articles/profile" className="rounded-md border border-navy px-4 py-2.5 font-semibold no-underline">My profile</Link><Link href="/admin/articles/new" className="rounded-md bg-navy px-4 py-2.5 font-semibold text-ivory no-underline">Write an article</Link>{editor && <Link href="/admin/articles/analytics" className="rounded-md border border-navy px-4 py-2.5 font-semibold no-underline">Analytics</Link>}</div></div>
      {done && MSG[done] && <p role="status" className="rounded-md border-l-4 border-[#2f7d4f] bg-[#e9f6ee] p-3 text-sm">{MSG[done]}</p>}
      {error && <p role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">You cannot delete that article.</p>}
      {waiting > 0 && <p className="rounded-md border-l-4 border-gold bg-[#fff7e0] p-3 text-sm"><strong>{waiting}</strong> article{waiting > 1 ? "s" : ""} awaiting review. <Link href="/admin/articles?f=submitted">Show</Link></p>}
      <p className="flex flex-wrap gap-3 text-sm"><Link href="/admin/articles">All</Link>{(Object.keys(ARTICLE_STATUS_LABEL) as ArticleStatus[]).map((k) => <Link key={k} href={`/admin/articles?f=${k}`}>{ARTICLE_STATUS_LABEL[k]}</Link>)}</p>
      <div className="overflow-x-auto rounded-lg border border-line bg-paper"><table className="w-full text-left text-sm"><thead className="text-xs uppercase text-slate"><tr><th className="p-3">Title</th>{editor && <th className="p-3">Author</th>}<th className="p-3">Status</th><th className="p-3">Views</th><th className="p-3">Updated</th></tr></thead>
        <tbody>{list.length ? list.map((x: any) => <tr key={x.id} className="border-t border-line"><td className="p-3"><Link href={`/admin/articles/${x.id}`} className="font-semibold">{x.title}</Link></td>{editor && <td className="p-3">{x.author_name}</td>}<td className="p-3">{ARTICLE_STATUS_LABEL[x.status as ArticleStatus]}</td><td className="p-3">{x.status === "published" ? (views[x.id] ?? 0).toLocaleString("en-IN") : "–"}</td><td className="p-3">{new Date(x.updated_at).toLocaleDateString("en-IN")}</td></tr>) : <tr><td colSpan={5} className="p-4 text-slate">No articles yet. Press “Write an article”.</td></tr>}</tbody></table></div>
      {editor && <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Add an article published elsewhere</h2><p className="text-sm text-slate">Paste a Substack (or other approved site) link. We read its title, summary and picture, create a draft with the author&apos;s photo and profile, and link readers to the original. You review it, then publish.</p>
        <ActionForm action={importExternal} label="Fetch and create draft" className="mt-3 space-y-3"><input name="url" type="url" required placeholder="https://…substack.com/p/…" aria-label="Article link" className={inputCls} />
          <select name="author" aria-label="Author" className={inputCls} defaultValue="shokin-chauhan"><option value="me">Me</option>{TEAM.map((t) => <option key={t.slug} value="founder">{t.name} (Founder)</option>)}{(advOpts ?? []).map((x: any) => <option key={x.slug} value={x.slug}>{x.name} (Strategic Advisor)</option>)}<option value="custom">Someone else (type name)</option></select>
          <input name="custom_name" placeholder="Author name (only if “Someone else”)" aria-label="Author name" className={inputCls} /><input name="linkedin" placeholder="Author LinkedIn link (optional)" aria-label="LinkedIn" className={inputCls} /></ActionForm></section>}
      {editor && <section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl">Invite a writer</h2><p className="text-sm text-slate">They receive an email, set a password and can write and submit articles. They cannot publish. You and the other editors review and publish instantly.</p>
        <ActionForm action={inviteWriter} label="Send invitation" className="mt-3 space-y-3"><input name="name" placeholder="Writer's name" aria-label="Name" className={inputCls} /><input name="email" type="email" required placeholder="writer@email.com" aria-label="Email" className={inputCls} /></ActionForm></section>}
    </div>
  );
}
