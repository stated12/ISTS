"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { requireStaff } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { safeImage } from "@/lib/markdown";
import { articleSlug, cleanSocial } from "@/lib/article-rules";
import type { AMsg } from "./article-actions";

const reval = (slug?: string) => { for (const p of ["/", "/advisors", "/people", "/sitemap.xml"]) revalidatePath(p); if (slug) { revalidatePath(`/advisors/${slug}`); revalidatePath(`/articles/author/${slug}`); } };
export async function saveAdvisor(_p: AMsg, fd: FormData): Promise<AMsg> {
  const s = await requireStaff("people", "write"); const db = supabaseAdmin(); const id = String(fd.get("id") ?? "");
  const name = String(fd.get("name") ?? "").trim().slice(0, 120); if (!name) return { error: "Add the advisor's name." };
  const status = String(fd.get("status") ?? "draft"); if (!["draft", "published", "withdrawn"].includes(status)) return { error: "Bad status." };
  const consent = fd.get("consent_confirmed") === "on"; if (status === "published" && !consent) return { error: "Tick the box to confirm written consent before publishing." };
  const photo = String(fd.get("photo_url") ?? "").trim(); const ann = String(fd.get("announcement_url") ?? "").trim();
  if (photo && !safeImage(photo)) return { error: "Invalid photo." }; if (ann && !safeImage(ann)) return { error: "Invalid announcement picture." };
  const li = cleanSocial("linkedin", String(fd.get("linkedin") ?? "")); if (li === null) return { error: "The LinkedIn link is not valid." };
  const eff = String(fd.get("effective_from") ?? "").trim(); if (eff && !/^\d{4}-\d{2}-\d{2}$/.test(eff)) return { error: "Use the date picker for the effective date." };
  const row = { name, honours: String(fd.get("honours") ?? "").trim().slice(0, 120) || null, designation: String(fd.get("designation") ?? "").trim().slice(0, 200) || null, bio: String(fd.get("bio") ?? "").trim().slice(0, 1200) || null,
    focus: String(fd.get("focus") ?? "").split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 8), photo_url: photo || null, announcement_url: ann || null, linkedin: li || null, effective_from: eff || null,
    show_on_home_leadership: fd.get("show_on_home_leadership") === "on", sort_order: Math.max(0, Math.min(999, Number(fd.get("sort_order")) || 100)), status, consent_confirmed: consent };
  let slug = "";
  if (id) { const { data: cur } = await db.from("advisors").select("slug").eq("id", id).maybeSingle(); if (!cur) return { error: "Advisor not found." }; slug = cur.slug; const { error } = await db.from("advisors").update(row).eq("id", id); if (error) return { error: error.message }; }
  else { slug = articleSlug(name.replace(/^(mr|mrs|ms|dr|lt gen|lt\.? gen\.?|gen|maj gen|col|brig|prof)\b\.?\s+/i, "")).slice(0, 60); const { error, data } = await db.from("advisors").insert({ ...row, slug }).select("id").single(); if (error) return { error: /duplicate|unique/i.test(error.message) ? "An advisor with that name already exists." : /advisors/.test(error.message) ? "Run SQL part 28 first." : error.message }; await audit(s, "advisor.create", "advisors", data.id, { name }); reval(slug); redirect(`/admin/advisors/${data.id}?saved=1`); }
  await audit(s, "advisor.update", "advisors", id, { name, status }); reval(slug);
  // keep the author snapshot on this advisor's articles in step with the profile
  await db.from("articles").update({ author_name: name, author_photo_url: row.photo_url, author_bio: row.designation, author_links: row.linkedin ? { linkedin: row.linkedin } : {} }).eq("author_slug", slug).is("author_id", null);
  return { ok: true, notice: "Saved." };
}
export async function deleteAdvisor(fd: FormData) {
  const s = await requireStaff("people", "write"); const id = String(fd.get("id") ?? ""); const db = supabaseAdmin();
  const { data: a } = await db.from("advisors").select("slug,name").eq("id", id).maybeSingle(); if (a) { await db.from("advisors").delete().eq("id", id); await audit(s, "advisor.delete", "advisors", id, { name: a.name }); reval(a.slug); }
  redirect("/admin/advisors");
}
