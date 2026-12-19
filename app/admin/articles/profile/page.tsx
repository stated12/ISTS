import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ProfileForm } from "@/components/admin/ProfileForm";
export const dynamic = "force-dynamic";
export const metadata = { title: "My author profile" };
export default async function Profile() {
  const s = await requireStaff("articles", "write"); const { data: p } = await supabaseAdmin().from("author_profiles").select("*").eq("user_id", s.id).maybeSingle();
  const nm = (s.email.split("@")[0] || "").replace(/[._]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return (<div className="space-y-4"><p className="text-sm"><Link href="/admin/articles">← Articles</Link></p><h1 className="text-3xl">My author profile</h1><p className="text-sm text-slate">Shown with your articles and on your author page.</p>
    <ProfileForm p={{ display_name: p?.display_name ?? nm, bio: p?.bio ?? "", photo_url: p?.photo_url ?? "", linkedin: p?.linkedin ?? "", x: p?.x ?? "", instagram: p?.instagram ?? "", facebook: p?.facebook ?? "", website: p?.website ?? "" }} /></div>);
}
