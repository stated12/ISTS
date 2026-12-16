"use client";
import { useActionState, type ReactNode } from "react";
import type { Msg } from "@/app/admin/actions";

export function ActionForm({ action, children, label = "Save", className = "space-y-4" }: { action: (p: Msg, fd: FormData) => Promise<Msg>; children: ReactNode; label?: string; className?: string }) {
  const [s, run, pending] = useActionState(action, {} as Msg);
  return (
    <form action={run} className={className}>
      {s.error && <div role="alert" className="rounded-md border-l-4 border-danger bg-[#fdecec] p-3 text-sm">{s.error}</div>}
      {s.notice && <div role="status" className="whitespace-pre-line rounded-md border-l-4 border-[#2f7d4f] bg-[#e9f6ee] p-3 text-sm">{s.notice}</div>}
      {children}
      <button disabled={pending} className="min-h-11 rounded-md bg-navy px-5 font-semibold text-ivory hover:bg-navy-2 disabled:opacity-60">{pending ? "Working…" : label}</button>
    </form>
  );
}
export const inputCls = "mt-1 block w-full rounded-md border border-slate/50 bg-white px-3 py-2.5 text-base";
