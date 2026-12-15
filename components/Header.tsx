import Link from "next/link";
import { NAV, SITE } from "@/lib/content/site";
import { Logo } from "./Logo";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 no-underline" aria-label={`${SITE.short} home`}>
          <Logo size={46} />
          <span className="leading-tight"><span className="block font-serif text-lg font-bold text-navy">ISTS Institute</span><span className="hidden text-[11px] uppercase tracking-[0.12em] text-slate sm:block">Strategic Technology &amp; Security</span></span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <div key={n.label} className="group relative">
              <Link href={n.href} className="rounded px-2.5 py-2 text-sm font-medium text-ink no-underline hover:bg-ivory">{n.label}</Link>
              {n.children && (
                <div className="invisible absolute left-0 top-full min-w-56 rounded-md border border-line bg-paper p-2 opacity-0 shadow-lg group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {n.children.map((c) => <Link key={c.href + c.label} href={c.href} className="block rounded px-3 py-2 text-sm no-underline hover:bg-ivory">{c.label}</Link>)}
                </div>
              )}
            </div>
          ))}
          <Link href="/search" className="ml-1 rounded px-2.5 py-2 text-sm font-medium no-underline hover:bg-ivory" aria-label="Search">Search</Link>
        </nav>
        <details className="relative lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center rounded border border-navy px-4 text-sm font-semibold text-navy">Menu</summary>
          <nav aria-label="Mobile" className="absolute right-0 top-full mt-2 max-h-[75vh] w-72 overflow-auto rounded-md border border-line bg-paper p-2 shadow-lg">
            {NAV.map((n) => (
              <div key={n.label} className="border-b border-line/60 py-1 last:border-0">
                <Link href={n.href} className="block px-3 py-2 font-semibold text-navy no-underline">{n.label}</Link>
                {n.children?.map((c) => <Link key={c.href + c.label} href={c.href} className="block px-6 py-1.5 text-sm text-slate no-underline">{c.label}</Link>)}
              </div>
            ))}
            <Link href="/search" className="block px-3 py-2 font-semibold text-navy no-underline">Search</Link>
            <Link href="/contact" className="block px-3 py-2 font-semibold text-navy no-underline">Contact</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
