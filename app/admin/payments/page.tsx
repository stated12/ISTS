import { requireStaff } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatINR } from "@/lib/payments";
export const dynamic = "force-dynamic";
export default async function Payments() {
  await requireStaff("finance", "read");
  const { data } = await supabaseAdmin().from("payments").select("reference,kind,amount_paise,status,payer_name,payer_email,receipt_no,paid_at,created_at").order("created_at", { ascending: false }).limit(300);
  const paid = (data ?? []).filter((p) => p.status === "paid"); const total = paid.reduce((a, p) => a + p.amount_paise, 0);
  return (<div className="space-y-4"><h1 className="text-3xl">Payments</h1><p className="text-sm">Confirmed: {paid.length} payments, {formatINR(total)}. Status comes from verified Razorpay signatures only.</p>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-line"><th className="p-2">Date</th><th>Ref</th><th>Type</th><th>Amount</th><th>Status</th><th>Payer</th><th>Receipt</th></tr></thead>
      <tbody>{(data ?? []).map((p) => <tr key={p.reference} className="border-b border-line/60"><td className="p-2">{new Date(p.paid_at ?? p.created_at).toLocaleDateString("en-IN")}</td><td>{p.reference}</td><td>{p.kind}</td><td>{formatINR(p.amount_paise)}</td><td>{p.status}</td><td>{p.payer_name}<br /><span className="text-xs text-slate">{p.payer_email}</span></td><td>{p.receipt_no ?? ""}</td></tr>)}</tbody></table></div></div>);
}
