import { PageHeader, Section, Notice } from "@/components/ui";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
export const dynamic = "force-dynamic";
export const metadata = { title: "Confirm subscription", robots: { index: false } };
export default async function Confirm({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams; let ok = false;
  if (token && /^[a-f0-9]{48}$/.test(token) && adminConfigured()) {
    const { data } = await supabaseAdmin().from("subscribers").update({ status: "active", confirmed_at: new Date().toISOString() }).eq("token", token).neq("status", "unsubscribed").select("id").maybeSingle();
    ok = Boolean(data);
  }
  return (<><PageHeader title={ok ? "Subscription confirmed" : "Link not valid"} /><Section tone="white"><div className="mx-auto max-w-xl">{ok ? <Notice tone="ok">Thank you. You are subscribed.</Notice> : <Notice tone="error">This link is invalid, expired, or you have unsubscribed. Please subscribe again from the <a href="/newsletter">newsletter page</a>.</Notice>}</div></Section></>);
}
