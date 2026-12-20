import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can } from "@/lib/rbac";
import { canEditArticle, canDeleteArticle, type ArticleStatus } from "@/lib/article-rules";
import { refetchBody } from "../../article-actions";
import { ArticleEditor, type EditorArticle } from "@/components/admin/ArticleEditor";
export const dynamic = "force-dynamic";
export const metadata = { title: "Edit article" };
export default async function Edit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ fetch?: string }> }) {
  const { fetch: fx } = await searchParams;
  const s = await requireStaff("articles", "write"); const { id } = await params; const editor = can(s.roles, "articles", "approve"); const db = supabaseAdmin();
  let a: EditorArticle | null = null; let status: ArticleStatus = "draft"; let owner = true; let slug = "";
  if (id !== "new") {
    const { data } = await db.from("articles").select("*").eq("id", id).maybeSingle(); if (!data) notFound();
    owner = data.author_id === s.id; if (!editor && !owner) notFound(); status = data.status; slug = data.slug;
    a = { id: data.id, title: data.title, subtitle: data.subtitle ?? "", excerpt: data.excerpt ?? "", body: data.body ?? "", cover_url: data.cover_url ?? "", cover_alt: data.cover_alt ?? "", author_name: data.author_name, author_bio: data.author_bio ?? "", tags: (data.tags ?? []).join(", "), status: data.status, review_note: data.review_note ?? "", source_url: data.source_url ?? "", source_name: data.source_name ?? "" };
  }
  const { data: files } = await db.storage.from("article-images").list(s.id, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
  const images = (files ?? []).filter((f) => f.name).map((f) => ({ path: `${s.id}/${f.name}`, url: db.storage.from("article-images").getPublicUrl(`${s.id}/${f.name}`).data.publicUrl }));
  const { data: adv } = editor ? await db.from("advisors").select("slug,name").eq("status", "published").order("sort_order") : { data: [] };
  const nm = (s.email.split("@")[0] || "").replace(/[._]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return (
    <div className="space-y-4"><p className="text-sm"><Link href="/admin/articles">← Articles</Link>{status === "published" && slug && <> · <Link href={`/articles/${slug}`} target="_blank">View live</Link></>}</p>
      <h1 className="text-3xl">{a ? "Edit article" : "New article"}</h1>
      {fx === "ok" && <p role="status" className="rounded-md border-l-4 border-[#2f7d4f] bg-[#e9f6ee] p-3 text-sm">Full article text fetched. Read it through, then publish.</p>}
      {fx === "partial" && <p role="alert" className="rounded-md border-l-4 border-gold bg-[#fff7e0] p-3 text-sm">Only part of the text could be fetched (the page may be for paid subscribers or built in a way we cannot read). Check it, or paste the rest into the box.</p>}
      {(fx === "fail" || fx === "bad") && <p role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">Could not fetch the text. Paste it into the box below.</p>}
      {a && a.source_url && editor && <form action={refetchBody}><input type="hidden" name="id" value={a.id} /><button className="rounded-md border border-navy px-4 py-2 text-sm font-semibold">Fetch full text again from the original link</button><span className="ml-2 text-xs text-slate">Replaces the body below.</span></form>}
      <ArticleEditor article={a} images={images} isEditor={editor} canEdit={id === "new" || canEditArticle(editor, owner, status)} canDelete={id !== "new" && canDeleteArticle(editor, owner, status)} defaultAuthor={nm} authors={(adv ?? []) as { slug: string; name: string }[]} />
    </div>
  );
}
