import { PageHeader, Section, Notice } from "@/components/ui";
import { SupportForm } from "@/components/SupportForm";
import { getPlans } from "@/lib/data";
export const revalidate = 60;
export const metadata = { title: "Support the Institute", description: "Become a member or support independent strategic-technology research." };
export default async function Support() {
  const plans = await getPlans();
  const enabled = Boolean(process.env.RAZORPAY_KEY_ID);
  return (<><PageHeader eyebrow="Support" title="Support independent research" lead="Contributions fund open, independent analysis. Funders are disclosed and never influence conclusions." />
    <Section tone="white"><div className="mx-auto max-w-xl">
      <Notice tone="warn">The Institute&apos;s legal form and any tax-exemption status (80G/12A) are not yet confirmed, so receipts are acknowledgements only, not tax certificates. Foreign contributions are not accepted here.</Notice>
      <div className="mt-6">{enabled ? <SupportForm plans={plans} /> : <Notice tone="info">Online payments are being switched on. Until then, please write to us through the <a href="/collaborate/funding">funding enquiry</a>.</Notice>}</div>
      <p className="mt-6 text-sm text-slate">Payments are processed by Razorpay; we never see your card or UPI details. See <a href="/legal/refunds">Payments and Refunds</a>.</p>
    </div></Section></>);
}
