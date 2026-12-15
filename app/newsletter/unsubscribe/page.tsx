import { PageHeader, Section, Notice } from "@/components/ui";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminConfigured } from "@/lib/supabase/env";
export const dynamic = "force-dynamic";
export const metadata = { title: "Unsubscribe", robots: { index: false } };
export default async function Unsub({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams; let ok = false;
  if (token && /^[a-f0-9]{48}$/.test(token) && adminConfigured()) {
    const { data } = await supabaseAdmin().from("subscribers").update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() }).eq("token", token).select("id").maybeSingle();
    ok = Boolean(data);
  }
  return (<><PageHeader title={ok ? "You are unsubscribed" : "Link not valid"} /><Section tone="white"><div className="mx-auto max-w-xl">{ok ? <Notice tone="ok">You will not receive further newsletters.</Notice> : <Notice tone="error">This link is not valid. Write to us through the <a href="/contact">contact page</a> and we will remove you.</Notice>}</div></Section></>);
}
