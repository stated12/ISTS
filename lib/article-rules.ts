export const ARTICLE_STATUS = ["draft", "submitted", "changes_requested", "published", "rejected"] as const;
export type ArticleStatus = (typeof ARTICLE_STATUS)[number];
export const ARTICLE_STATUS_LABEL: Record<ArticleStatus, string> = { draft: "Draft", submitted: "Awaiting review", changes_requested: "Changes requested", published: "Published", rejected: "Declined" };
export type Intent = "save" | "submit" | "publish" | "changes" | "reject" | "unpublish";
const OWNER_EDITABLE: ArticleStatus[] = ["draft", "changes_requested"];
export const canEditArticle = (editor: boolean, owner: boolean, status: ArticleStatus) => editor || (owner && OWNER_EDITABLE.includes(status));
export const canDeleteArticle = (editor: boolean, owner: boolean, status: ArticleStatus) => editor || (owner && status === "draft");
export function applyIntent(intent: Intent, current: ArticleStatus | null, editor: boolean, owner: boolean): { ok: true; status: ArticleStatus } | { ok: false; error: string } {
  const cur = current ?? "draft"; const isNew = current === null;
  if (!isNew && !canEditArticle(editor, owner, cur)) return { ok: false, error: "You cannot edit this article in its current state." };
  switch (intent) {
    case "save": return { ok: true, status: cur };
    case "submit": return cur === "draft" || cur === "changes_requested" ? { ok: true, status: "submitted" } : { ok: false, error: "Only a draft can be submitted." };
    case "publish": return editor ? { ok: true, status: "published" } : { ok: false, error: "Only editors can publish." };
    case "changes": return editor && cur === "submitted" ? { ok: true, status: "changes_requested" } : { ok: false, error: "Changes can be requested only by an editor on a submitted article." };
    case "reject": return editor && !isNew ? { ok: true, status: "rejected" } : { ok: false, error: "Only editors can decline an article." };
    case "unpublish": return editor && cur === "published" ? { ok: true, status: "draft" } : { ok: false, error: "Only editors can unpublish." };
  }
}
export const articleSlug = (title: string) => title.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 80).replace(/^-|-$/g, "") || "article";
export const parseTags = (s: string) => [...new Set(s.split(",").map((t) => t.trim().toLowerCase().replace(/\s+/g, " ")).filter((t) => t && t.length <= 30))].slice(0, 8);
export const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export function sniffImage(b: Uint8Array): string | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}
export const SOCIALS = ["linkedin", "x", "instagram", "facebook", "website"] as const;
export type Social = (typeof SOCIALS)[number];
export const SOCIAL_LABEL: Record<Social, string> = { linkedin: "LinkedIn", x: "X (Twitter)", instagram: "Instagram", facebook: "Facebook", website: "Website" };
const HOSTS: Record<Social, RegExp | null> = { linkedin: /(^|\.)linkedin\.com$/, x: /(^|\.)(x|twitter)\.com$/, instagram: /(^|\.)instagram\.com$/, facebook: /(^|\.)(facebook|fb)\.com$/, website: null };
/** Returns a clean https URL, "" for empty, or null if invalid. Accepts bare handles for x/instagram. */
export function cleanSocial(kind: Social, raw: string): string | null {
  let v = raw.trim(); if (!v) return "";
  if ((kind === "x" || kind === "instagram") && /^@?[A-Za-z0-9_.]{1,30}$/.test(v)) return `https://${kind === "x" ? "x.com" : "instagram.com"}/${v.replace(/^@/, "")}`;
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  try { const u = new URL(v); if (u.protocol !== "https:" && u.protocol !== "http:") return null; const re = HOSTS[kind]; if (re && !re.test(u.hostname.toLowerCase())) return null; if (!u.hostname.includes(".")) return null; u.protocol = "https:"; return u.toString().slice(0, 300); } catch { return null; }
}
export const shareLinks = (title: string, url: string) => {
  const t = encodeURIComponent(title), u = encodeURIComponent(url), both = encodeURIComponent(`${title} ${url}`);
  return [["WhatsApp", `https://wa.me/?text=${both}`], ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`], ["X", `https://twitter.com/intent/tweet?text=${t}&url=${u}`], ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`], ["Telegram", `https://t.me/share/url?url=${u}&text=${t}`], ["Email", `mailto:?subject=${t}&body=${both}`]] as [string, string][];
};
