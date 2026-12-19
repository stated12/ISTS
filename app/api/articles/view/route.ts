import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
import { allow } from "@/lib/ratelimit";
export const dynamic = "force-dynamic";
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|monitor|curl|wget/i;
export async function POST(req: Request) {
  try {
    if (!adminConfigured() || BOT.test(req.headers.get("user-agent") || "")) return new NextResponse(null, { status: 204 });
    const b = (await req.json().catch(() => ({}))) as { slug?: string; first?: boolean; ref?: string };
    const slug = String(b.slug ?? ""); if (!/^[a-z0-9-]{1,100}$/.test(slug)) return new NextResponse(null, { status: 204 });
    if (!(await allow("article-view", 120, 10))) return new NextResponse(null, { status: 204 });
    let host = ""; try { const u = new URL(String(b.ref ?? "")); host = u.hostname.replace(/^www\./, ""); const own = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://x").hostname.replace(/^www\./, ""); if (host === own) host = ""; } catch {}
    await supabaseAdmin().rpc("bump_article_view", { p_slug: slug, p_new_session: Boolean(b.first), p_host: host });
  } catch {}
  return new NextResponse(null, { status: 204 });
}
