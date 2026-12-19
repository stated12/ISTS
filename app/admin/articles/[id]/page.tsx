import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can } from "@/lib/rbac";
import { canEditArticle, canDeleteArticle, type ArticleStatus } from "@/lib/article-rules";
import { ArticleEditor, type EditorArticle } from "@/components/admin/ArticleEditor";
export const dynamic = "force-dynamic";
export const metadata = { title: "Edit article" };
export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireStaff("articles", "write"); const { id } = await params; const editor = can(s.roles, "articles", "approve"); const db = supabaseAdmin();
  let a: EditorArticle | null = null; let status: ArticleStatus = "draft"; let owner = true; let slug = "";
  if (id !== "new") {
    const { data } = await db.from("articles").select("*").eq("id", id).maybeSingle(); if (!data) notFound();
    owner = data.author_id === s.id; if (!editor && !owner) notFound(); status = data.status; slug = data.slug;
    a = { id: data.id, title: data.title, subtitle: data.subtitle ?? "", excerpt: data.excerpt ?? "", body: data.body ?? "", cover_url: data.cover_url ?? "", cover_alt: data.cover_alt ?? "", author_name: data.author_name, author_bio: data.author_bio ?? "", tags: (data.tags ?? []).join(", "), status: data.status, review_note: data.review_note ?? "", source_url: data.source_url ?? "", source_name: data.source_name ?? "" };
  }
  const { data: files } = await db.storage.from("article-images").list(s.id, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
  const images = (files ?? []).filter((f) => f.name).map((f) => ({ path: `${s.id}/${f.name}`, url: db.storage.from("article-images").getPublicUrl(`${s.id}/${f.name}`).data.publicUrl }));
  const nm = (s.email.split("@")[0] || "").replace(/[._]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return (
    <div className="space-y-4"><p className="text-sm"><Link href="/admin/articles">← Articles</Link>{status === "published" && slug && <> · <Link href={`/articles/${slug}`} target="_blank">View live</Link></>}</p>
      <h1 className="text-3xl">{a ? "Edit article" : "New article"}</h1>
      <ArticleEditor article={a} images={images} isEditor={editor} canEdit={id === "new" || canEditArticle(editor, owner, status)} canDelete={id !== "new" && canDeleteArticle(editor, owner, status)} defaultAuthor={nm} />
    </div>
  );
}
