import { ActionForm, inputCls } from "@/components/admin/ActionForm";
import { healthCheck } from "../actions";
export const dynamic = "force-dynamic";
export const metadata = { title: "Health check", robots: { index: false } };
export default function Health() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16"><h1 className="text-3xl">Deployment health check</h1>
      <p className="mt-2 text-sm text-slate">Shows which database project the site uses, whether each table exists, and whether the Razorpay keys work. Needs the one-time secret. Shows no passwords or keys.</p>
      <div className="mt-6"><ActionForm action={healthCheck} label="Run check"><div><label htmlFor="secret" className="text-sm font-semibold">One-time secret</label><input id="secret" name="secret" type="password" required autoComplete="off" className={inputCls} /></div></ActionForm></div>
    </div>
  );
}
