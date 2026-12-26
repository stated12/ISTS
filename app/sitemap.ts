import { ALL_COURSES } from "@/lib/content/courses";
import { WATCHLIST } from "@/lib/content/investors";
import type { MetadataRoute } from "next";
import { getDivisions, getPublications, getTechs, getProgrammes, getEvents, getNews, getArticleList, getAdvisors } from "@/lib/data";
import { FORM_LIST } from "@/lib/forms";
import { LEGAL } from "@/lib/content/legal";
import { TOPICS } from "@/lib/content/topics";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const [d, p, t, g, e, n, ar, adv] = await Promise.all([getDivisions(), getPublications(), getTechs(), getProgrammes(), getEvents(), getNews(), getArticleList(500), getAdvisors()]);
  const paths = ["", "/investors", "/investors/watchlist", "/investors/submissions", "/investors/diligence", "/articles", "/advisors", ...adv.map((x) => `/advisors/${x.slug}`), "/articles/write-for-us", ...ar.map((x) => `/articles/${x.slug}`), "/support", "/newsletter", "/training", "/classes", "/programmes/defence-mba", "/experts", "/press", "/hi", "/about", "/about/mission-vision", "/about/governance", "/about/ethics-independence", "/about/annual-reports", "/research", "/research/agenda", "/research/projects", "/research/methods", "/observatory", "/observatory/methodology", "/publications", "/people", "/programmes", "/collaborate", "/events", "/news", "/join", "/contact", "/search",
    ...d.map((x) => `/research/${x.slug}`), ...p.map((x) => `/publications/${x.slug}`), ...t.map((x) => `/observatory/${x.slug}`), ...g.map((x) => `/programmes/${x.slug}`), ...e.map((x) => `/events/${x.slug}`), ...n.map((x) => `/news/${x.slug}`),
    ...FORM_LIST.filter((f) => f.slug !== "contact").map((f) => `/collaborate/${f.slug}`), ...LEGAL.map((l) => `/legal/${l.slug}`), ...ALL_COURSES.map((c) => `/training/${c.slug}`), ...WATCHLIST.map((w) => `/investors/watchlist/${w.slug}`), ...TOPICS.map((x) => `/topics/${x.slug}`)];
  return paths.map((x) => ({ url: `${base}${x}`, lastModified: new Date() }));
}
