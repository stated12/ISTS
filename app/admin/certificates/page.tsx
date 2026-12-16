import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export default async function Certs() {
  await requireStaff("programmes", "read");
  const { data } = await supabaseAdmin().from("certificates").select("code,learner_name,learner_email,course_title,score,total,issued_at,revoked").order("issued_at", { ascending: false }).limit(300);
  return (<div className="space-y-4"><h1 className="text-3xl">Certificates issued</h1><p className="text-sm">{data?.length ?? 0} shown. Verification page: /verify/CODE.</p>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-line"><th className="p-2">Date</th><th>Code</th><th>Learner</th><th>Course</th><th>Score</th></tr></thead>
      <tbody>{(data ?? []).map((c) => <tr key={c.code} className="border-b border-line/60"><td className="p-2">{new Date(c.issued_at).toLocaleDateString("en-IN")}</td><td>{c.code}{c.revoked ? " (revoked)" : ""}</td><td>{c.learner_name}<br /><span className="text-xs text-slate">{c.learner_email}</span></td><td>{c.course_title}</td><td>{c.score}/{c.total}</td></tr>)}</tbody></table></div></div>);
}
