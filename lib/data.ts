import "server-only";
import { ADVISORS_FALLBACK, type Advisor } from "@/lib/content/advisors";
import { supabasePublic } from "./supabase/public";
import { DIVISIONS, type Division } from "./content/divisions";
import { TECHS, type Tech, DISCLAIMER } from "./content/technologies";
import { ARTICLES, ARTICLE_DISCLOSURE } from "./content/articles";
import { PROGRAMMES, type Programme } from "./content/programmes";
import { REVIEW_DATE, type Ref } from "./content/types";

// Public content readers. They read the database (RLS: published only). If the database is not configured
// or unreachable, they fall back to the bundled editorial seed so the site still renders truthfully.
export type Pub = {
  slug: string; type: string; title: string; subtitle: string; abstract: string; body: { h: string; p: string[] }[];
  division: string; keywords: string[]; refs: Ref[]; authors: string[]; disclosures: string; publishedAt: string; lastReviewed: string;
  version: number; correction: string | null; pdf: string | null; status: string;
};
export type TechView = Tech & { lastReviewed: string; author: string; reviewer: string; disclaimer: string; corrections: string[] };
export type EventView = { slug: string; title: string; purpose: string; startsAt: string; endsAt: string | null; timezone: string; venue: string | null; onlineLink: string | null; agenda: string | null; registrationTerms: string | null; accessibility: string | null; privacy: string | null; cancellation: string | null; status: string; speakers: { name: string; affiliation: string | null }[]; resources: { title: string; url: string | null }[] };
export type NewsView = { slug: string; category: string | null; title: string; summary: string | null; body: string; author: string; publishedAt: string | null; sources: string[]; correctionChannel: string };
export type PersonView = { id: string; name: string; designation: string | null; bio: string | null; affiliation: string | null; expertise: string | null; category: string | null; photo: string | null };

async function rows<T>(fn: (db: NonNullable<ReturnType<typeof supabasePublic>>) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[] | null> {
  const db = supabasePublic();
  if (!db) return null;
  try { const { data, error } = await fn(db); if (error || !data) return null; return data; } catch { return null; }
}

export async function getDivisions(): Promise<Division[]> {
  const r = await rows<any>((db) => db.from("research_divisions").select("*").eq("status", "published").order("sort_order"));
  if (!r || !r.length) return DIVISIONS;
  return r.map((d) => ({ slug: d.slug, name: d.name, summary: d.summary, description: d.description, questions: d.questions ?? [], outputs: d.outputs ?? "", programmes: d.programmes ?? [], reading: d.reading ?? [], topics: [] }));
}
export async function getDivision(slug: string) { return (await getDivisions()).find((d) => d.slug === slug) ?? null; }

export async function getProgrammes(): Promise<Programme[]> {
  const r = await rows<any>((db) => db.from("programmes").select("*").eq("status", "published").order("sort_order"));
  if (!r || !r.length) return PROGRAMMES;
  return r.map((p) => ({ slug: p.slug, name: p.name, status: p.status_note ?? "", summary: p.summary, description: p.description, details: p.details ?? [], cta: { label: p.cta_label ?? "Contact us", href: p.cta_href ?? "/contact" } }));
}
export async function getProgramme(slug: string) { return (await getProgrammes()).find((p) => p.slug === slug) ?? null; }

export async function getTechs(): Promise<TechView[]> {
  const r = await rows<any>((db) => db.from("technology_profiles").select("*, technology_references(*)").eq("status", "published").order("title"));
  if (!r || !r.length) return TECHS.map((t) => ({ ...t, lastReviewed: REVIEW_DATE, author: "ISTS Institute editorial (AI-assisted draft)", reviewer: "Pending independent review", disclaimer: DISCLAIMER, corrections: [] }));
  return r.map((t) => ({
    slug: t.slug, title: t.title, category: t.category, summary: t.summary, civilian: t.civilian, relevance: t.relevance, maturity: t.maturity, indiaContext: t.india_context ?? "", policy: t.policy ?? "", limitations: t.limitations ?? "", questions: t.questions ?? [],
    refs: (t.technology_references ?? []).sort((a: any, b: any) => a.position - b.position).map((x: any) => ({ title: x.title, publisher: x.publisher ?? "", year: x.year ?? undefined, url: x.url ?? "" })),
    lastReviewed: t.last_reviewed ?? "Not recorded", author: t.author ?? "Not recorded", reviewer: t.reviewer ?? "Not recorded", disclaimer: t.disclaimer, corrections: (t.correction_history ?? []).map(String),
  }));
}
export async function getTech(slug: string) { return (await getTechs()).find((t) => t.slug === slug) ?? null; }

export async function getPublications(): Promise<Pub[]> {
  const r = await rows<any>((db) => db.from("publications").select("*, publication_references(*), publication_authors(*)").eq("status", "published").order("published_at", { ascending: false }));
  if (!r || !r.length) return ARTICLES.map((a) => ({ slug: a.slug, type: a.type, title: a.title, subtitle: a.subtitle, abstract: a.abstract, body: a.body, division: a.division, keywords: a.keywords, refs: a.refs, authors: ["ISTS Institute editorial team (AI-assisted draft)"], disclosures: ARTICLE_DISCLOSURE, publishedAt: REVIEW_DATE, lastReviewed: REVIEW_DATE, version: 1, correction: null, pdf: null, status: "published" }));
  return r.map((p) => ({
    slug: p.slug, type: p.type, title: p.title, subtitle: p.subtitle ?? "", abstract: p.abstract, body: Array.isArray(p.body) ? p.body : [], division: p.division_slug ?? "", keywords: p.keywords ?? [], disclosures: p.disclosures ?? "",
    refs: (p.publication_references ?? []).sort((a: any, b: any) => a.position - b.position).map((x: any) => ({ title: x.title, publisher: x.publisher ?? "", year: x.year ?? undefined, url: x.url ?? "" })),
    authors: (p.publication_authors ?? []).sort((a: any, b: any) => a.position - b.position).map((x: any) => (x.affiliation_consent && x.affiliation ? `${x.name}, ${x.affiliation}` : x.name)),
    publishedAt: p.published_at ?? "", lastReviewed: p.last_reviewed ?? "", version: p.version, correction: p.correction_notice, pdf: p.pdf_path, status: p.status,
  }));
}
export async function getPublication(slug: string) { return (await getPublications()).find((p) => p.slug === slug) ?? null; }

export async function getEvents(): Promise<EventView[]> {
  const r = await rows<any>((db) => db.from("events").select("*, event_speakers(*), event_resources(*)").in("status", ["published", "completed", "cancelled"]).order("starts_at"));
  return (r ?? []).map((e) => ({ slug: e.slug, title: e.title, purpose: e.purpose, startsAt: e.starts_at, endsAt: e.ends_at, timezone: e.timezone, venue: e.venue, onlineLink: e.online_link, agenda: e.agenda, registrationTerms: e.registration_terms, accessibility: e.accessibility, privacy: e.privacy_notice, cancellation: e.cancellation_info, status: e.status,
    speakers: (e.event_speakers ?? []).filter((s: any) => s.consent && s.confirmed).map((s: any) => ({ name: s.name, affiliation: s.affiliation })), resources: (e.event_resources ?? []).filter((x: any) => x.authorised).map((x: any) => ({ title: x.title, url: x.url })) }));
}
export async function getEvent(slug: string) { return (await getEvents()).find((e) => e.slug === slug) ?? null; }

export async function getNews(): Promise<NewsView[]> {
  const r = await rows<any>((db) => db.from("news_articles").select("*").eq("status", "published").order("published_at", { ascending: false }));
  return (r ?? []).map((n) => ({ slug: n.slug, category: n.category_slug, title: n.title, summary: n.summary, body: n.body, author: n.author, publishedAt: n.published_at, sources: (n.source_links ?? []).map(String), correctionChannel: n.correction_channel }));
}
export async function getNewsItem(slug: string) { return (await getNews()).find((n) => n.slug === slug) ?? null; }

export async function getPeople(): Promise<PersonView[]> {
  const r = await rows<any>((db) => db.from("profiles").select("id,display_name,designation,biography,affiliation,expertise,category,photo_path").eq("approved", true).eq("visibility", "public").order("display_name"));
  return (r ?? []).map((p) => ({ id: p.id, name: p.display_name, designation: p.designation, bio: p.biography, affiliation: p.affiliation, expertise: p.expertise, category: p.category, photo: p.photo_path }));
}

export async function getPage(slug: string): Promise<{ title: string; body: string; seoTitle: string | null; seoDescription: string | null } | null> {
  const r = await rows<any>((db) => db.from("pages").select("*").eq("slug", slug).eq("status", "published").limit(1));
  const p = r?.[0]; return p ? { title: p.title, body: p.body, seoTitle: p.seo_title, seoDescription: p.seo_description } : null;
}

export type PlanView = { slug: string; name: string; description: string | null; amount_paise: number; billing: string };
export async function getPlans(): Promise<PlanView[]> {
  const r = await rows<any>((db) => db.from("membership_plans").select("slug,name,description,amount_paise,billing").eq("active", true).order("sort_order"));
  return r ?? [];
}
export type CourseView = { slug: string; title: string; summary: string; description: string | null; audience: string | null; duration: string | null; format: string | null; priceNote: string | null; modules: { title: string; body: string | null }[] };
const toCourse = (c: any, mods: any[] = []): CourseView => ({ slug: c.slug, title: c.title, summary: c.summary, description: c.description, audience: c.audience, duration: c.duration, format: c.format, priceNote: c.price_note, modules: mods.map((m) => ({ title: m.title, body: m.body })) });
export async function getCourses(): Promise<CourseView[]> {
  const r = await rows<any>((db) => db.from("courses").select("*").eq("status", "published").order("title"));
  return (r ?? []).map((c) => toCourse(c));
}
export async function getCourse(slug: string): Promise<CourseView | null> {
  const r = await rows<any>((db) => db.from("courses").select("*").eq("slug", slug).eq("status", "published").limit(1));
  if (!r?.[0]) return null;
  const m = await rows<any>((db) => db.from("course_modules").select("title,body,position").eq("course_id", r[0].id).order("position"));
  return toCourse(r[0], m ?? []);
}

export type ListingView = { slug: string; title: string; organisation: string | null; sector: string; stage: string | null; summary: string; seeking: string | null };
export async function getListings(): Promise<ListingView[]> {
  const r = await rows<any>((db) => db.from("tech_listings").select("slug,title,organisation,sector,stage,summary,seeking").eq("status", "published").eq("consent_confirmed", true).order("created_at", { ascending: false }));
  return r ?? [];
}

export type ArticleCard = { slug: string; title: string; subtitle: string | null; excerpt: string | null; cover_url: string | null; cover_alt: string | null; author_name: string; author_slug: string | null; author_photo_url: string | null; tags: string[]; published_at: string | null; body?: string };
const ACOLS = "slug,title,subtitle,excerpt,cover_url,cover_alt,author_name,author_slug,author_photo_url,tags,published_at";
export async function getArticleList(limit = 60): Promise<ArticleCard[]> {
  return (await rows<ArticleCard>((db) => db.from("articles").select(ACOLS).eq("status", "published").order("published_at", { ascending: false }).limit(limit))) ?? [];
}
export async function getArticleBySlug(slug: string): Promise<(ArticleCard & { body: string; author_bio: string | null; author_links: Record<string, string>; source_url: string | null; source_name: string | null }) | null> {
  const r = await rows<any>((db) => db.from("articles").select(`${ACOLS},body,author_bio,author_links,source_url,source_name`).eq("slug", slug).eq("status", "published").limit(1));
  return r?.[0] ?? null;
}
export async function getAuthorArticles(authorSlug: string): Promise<{ articles: ArticleCard[]; name: string; bio: string | null; photo: string | null; links: Record<string, string> } | null> {
  const r = await rows<any>((db) => db.from("articles").select(`${ACOLS},author_bio,author_links`).eq("status", "published").eq("author_slug", authorSlug).order("published_at", { ascending: false }));
  if (!r?.length) return null; const f = r[0]; return { articles: r, name: f.author_name, bio: f.author_bio, photo: f.author_photo_url, links: f.author_links ?? {} };
}

const ADV_COLS = "slug,name,honours,designation,bio,focus,photo_url,announcement_url,linkedin,effective_from,show_on_home_leadership,sort_order";
export async function getAdvisors(): Promise<Advisor[]> {
  const r = await rows<Advisor>((db) => db.from("advisors").select(ADV_COLS).eq("status", "published").eq("consent_confirmed", true).order("sort_order").order("name"));
  return r && r.length ? r : ADVISORS_FALLBACK;
}
export async function getAdvisor(slug: string): Promise<Advisor | null> { return (await getAdvisors()).find((a) => a.slug === slug) ?? null; }
export async function getAuthorSlugsWithArticles(): Promise<Set<string>> {
  const r = await rows<{ author_slug: string | null }>((db) => db.from("articles").select("author_slug").eq("status", "published").not("author_slug", "is", null));
  return new Set((r ?? []).map((x) => x.author_slug!).filter(Boolean));
}
