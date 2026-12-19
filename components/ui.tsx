import Link from "next/link";
import type { ReactNode } from "react";
import type { Ref } from "@/lib/content/types";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}
export function Section({ children, tone = "ivory", className = "", id }: { children: ReactNode; tone?: "ivory" | "white" | "navy"; className?: string; id?: string }) {
  const bg = tone === "navy" ? "bg-navy text-ivory [&_h1]:text-ivory [&_h2]:text-ivory [&_h3]:text-ivory [&_a]:text-ivory" : tone === "white" ? "bg-paper" : "bg-ivory";
  return <section id={id} className={`${bg} py-12 sm:py-16 ${className}`}><Container>{children}</Container></section>;
}
export function PageHeader({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="bg-gradient-to-b from-paper to-[#f4efe2]">
      <div className="tricolour" aria-hidden="true" />
      <Container className="py-10 sm:py-14">
        {eyebrow && <p className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-gold-ink">{eyebrow}</p>}
        <h1 className="max-w-3xl text-3xl sm:text-5xl">{title}</h1>
        {lead && <p className="mt-4 max-w-3xl text-lg text-slate">{lead}</p>}
        {children}
      </Container>
      <div className="h-px bg-line" aria-hidden="true" />
    </div>
  );
}
export function Card({ children, href, className = "" }: { children: ReactNode; href?: string; className?: string }) {
  const base = `block rounded-lg border border-line bg-paper p-5 ${className}`;
  if (href) return <Link href={href} className={`${base} no-underline transition hover:border-navy-2 hover:shadow-sm`}>{children}</Link>;
  return <div className={base}>{children}</div>;
}
export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "gold" | "navy" }) {
  const c = tone === "gold" ? "bg-[#f3e9cf] text-gold-ink" : tone === "navy" ? "bg-navy text-ivory" : "bg-[#e8ebf0] text-slate";
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${c}`}>{children}</span>;
}
export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" | "error" | "ok" }) {
  const c = tone === "warn" ? "border-gold bg-[#fbf3de]" : tone === "error" ? "border-danger bg-[#fdecec]" : tone === "ok" ? "border-[#2f7d4f] bg-[#e9f6ee]" : "border-navy-2 bg-[#eaeff7]";
  return <div role={tone === "error" ? "alert" : "note"} className={`rounded-md border-l-4 px-4 py-3 text-sm ${c}`}>{children}</div>;
}
export function Button({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "ghost" | "light" | "gold" | "outline-light" }) {
  const c = variant === "gold" ? "bg-gold text-navy hover:brightness-110" : variant === "outline-light" ? "border border-ivory/70 bg-white/5 text-ivory hover:bg-white/15" : variant === "primary" ? "bg-navy text-ivory hover:bg-navy-2" : variant === "light" ? "bg-ivory text-navy hover:bg-white" : "border border-navy text-navy hover:bg-navy hover:text-ivory";
  return <Link href={href} className={`inline-flex min-h-11 items-center rounded-md px-5 py-2.5 text-sm font-semibold no-underline ${c}`}>{children}</Link>;
}
export function RefList({ refs, title = "References" }: { refs: Ref[]; title?: string }) {
  if (!refs.length) return null;
  return (
    <div className="mt-8">
      <h2 className="text-xl">{title}</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate">
        {refs.map((r, i) => (
          <li key={i}><a href={r.url} rel="noopener noreferrer" target="_blank">{r.title}</a>. {r.publisher}{r.year ? `, ${r.year}` : ""}.</li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-slate">Links point to public sources. Confirm the current version and applicability before relying on any of them.</p>
    </div>
  );
}
export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-paper p-8 text-center">
      <p className="font-serif text-xl text-navy">{title}</p>
      <p className="mx-auto mt-2 max-w-xl text-slate">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export const fmtDate = (d: string | null | undefined) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : "");

export function AuthorBox({ name, bio, photo, slug, links }: { name: string; bio?: string | null; photo?: string | null; slug?: string | null; links?: Record<string, string> }) {
  const L: Record<string, string> = { linkedin: "LinkedIn", x: "X", instagram: "Instagram", facebook: "Facebook", website: "Website", substack: "Substack" };
  return (
    <div className="flex gap-4 rounded-lg border border-line bg-ivory p-4 text-sm">
      {photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={photo} alt={name} width={72} height={72} className="h-[72px] w-[72px] flex-none rounded-full object-cover" /> : <div className="h-[72px] w-[72px] flex-none rounded-full bg-line" aria-hidden="true" />}
      <div><p className="font-semibold">{slug ? <a href={`/articles/author/${slug}`}>{name}</a> : name}</p>{bio && <p className="mt-1 text-slate">{bio}</p>}
        {links && Object.keys(links).length > 0 && <p className="mt-2 flex flex-wrap gap-x-3">{Object.entries(links).map(([k, u]) => <a key={k} href={u} target="_blank" rel="noopener noreferrer nofollow me">{L[k] ?? k}</a>)}</p>}</div>
    </div>
  );
}
