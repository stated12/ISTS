import Link from "next/link";
import type { ReactNode } from "react";
import { getStaff } from "@/lib/auth";
import { canAny, ROLE_LABEL, type Role, type Resource } from "@/lib/rbac";
import { RESOURCES } from "@/lib/admin/resources";
import { logout } from "./actions";

export const metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const s = await getStaff();
  if (!s) return <div className="bg-ivory">{children}</div>;
  const all: { label: string; href: string; r: Resource }[] = [
    { label: "Dashboard", href: "/admin", r: "dashboard" }, { label: "Applications", href: "/admin/applications", r: "applications" }, { label: "Articles", href: "/admin/articles", r: "articles" }, { label: "Advisors", href: "/admin/advisors", r: "people" },
    ...RESOURCES.map((x) => ({ label: x.label, href: `/admin/content/${x.key}`, r: x.resource })),
    { label: "Payments", href: "/admin/payments", r: "finance" }, { label: "Certificates", href: "/admin/certificates", r: "programmes" }, { label: "Newsletter", href: "/admin/subscribers", r: "news" },
    { label: "Users & access", href: "/admin/users", r: "users" }, { label: "Audit log", href: "/admin/audit", r: "audit" }, { label: "Settings", href: "/admin/settings", r: "settings" },
  ];
  const items = all.filter((i) => canAny(s.roles, i.r));
  return (
    <div className="mx-auto max-w-7xl gap-6 px-4 py-6 lg:grid lg:grid-cols-[230px_1fr]">
      <aside className="mb-6 lg:mb-0">
        <details className="lg:open rounded-lg border border-line bg-paper p-3" open>
          <summary className="cursor-pointer font-semibold text-navy lg:hidden">Admin menu</summary>
          <p className="text-xs text-slate">{s.email}</p><p className="mb-2 text-xs font-semibold text-gold-ink">{s.roles.map((r) => ROLE_LABEL[r as Role] ?? r).join(", ")}</p>
          <nav aria-label="Admin" className="space-y-0.5">{items.map((i) => <Link key={i.href} href={i.href} className="block rounded px-2 py-1.5 text-sm no-underline hover:bg-ivory">{i.label}</Link>)}</nav>
          <form action={logout} className="mt-3"><button className="text-sm underline">Sign out</button></form>
        </details>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
