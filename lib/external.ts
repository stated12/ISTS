// Reads public metadata (Open Graph) from an article page on an approved publishing site. Pure parsing helpers are testable.
export const DEFAULT_HOSTS = ["substack.com", "medium.com", "linkedin.com", "hindustantimes.com", "thehindu.com", "theprint.in", "orfonline.org", "claws.co.in"];
export const allowedHosts = () => [...DEFAULT_HOSTS, ...(process.env.EXTERNAL_ARTICLE_HOSTS || "").split(",").map((h) => h.trim().toLowerCase()).filter(Boolean)];
export function checkSource(raw: string): { ok: true; url: string; host: string } | { ok: false; error: string } {
  let u: URL; try { u = new URL(raw.trim()); } catch { return { ok: false, error: "That is not a valid link." }; }
  if (u.protocol !== "https:") return { ok: false, error: "Use an https link." };
  const h = u.hostname.toLowerCase();
  if (!allowedHosts().some((a) => h === a || h.endsWith(`.${a}`))) return { ok: false, error: `Links from ${h} are not enabled. Add it to EXTERNAL_ARTICLE_HOSTS in Vercel.` };
  // Normalise: drop share tracking and open.substack.com wrapper keeps working through redirects.
  for (const k of [...u.searchParams.keys()]) if (/^(utm_|r$|triedRedirect|showWelcomeOnShare|source)/i.test(k)) u.searchParams.delete(k);
  u.hash = ""; return { ok: true, url: u.toString(), host: h };
}
const dec = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#x27;/g, "'").replace(/&nbsp;/g, " ");
export type Meta = { title?: string; description?: string; image?: string; published?: string; author?: string; canonical?: string; site?: string };
export function parseMeta(html: string): Meta {
  const head = html.slice(0, 400000); const tags = head.match(/<meta\s[^>]*>/gi) ?? []; const m: Record<string, string> = {};
  for (const t of tags) { const k = /(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(t)?.[1]?.toLowerCase(); const v = /content\s*=\s*"([^"]*)"|content\s*=\s*'([^']*)'/i.exec(t); if (k && v && !(k in m)) m[k] = dec((v[1] ?? v[2] ?? "").trim()); }
  const title = m["og:title"] || m["twitter:title"] || dec(/<title[^>]*>([^<]*)<\/title>/i.exec(head)?.[1]?.trim() ?? "");
  const canonical = /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i.exec(head)?.[1];
  return { title: title || undefined, description: m["og:description"] || m["description"] || m["twitter:description"] || undefined, image: m["og:image"] || m["twitter:image"] || undefined, published: m["article:published_time"] || undefined, author: m["author"] || m["article:author"] || undefined, canonical, site: m["og:site_name"] || undefined };
}
