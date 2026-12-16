"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/content/site";

// Closes the mobile menu (and drops hover/focus on desktop dropdowns) whenever a link is used or the page changes.
export function HeaderNav({ nav }: { nav: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);
  const done = (e: { currentTarget: { blur?: () => void } }) => { setOpen(false); try { e.currentTarget.blur?.(); (document.activeElement as HTMLElement | null)?.blur?.(); } catch {} };
  return (
    <>
      <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
        {nav.map((n) => (
          <div key={n.label} className="group relative">
            <Link href={n.href} onClick={done} className="rounded px-2.5 py-2 text-sm font-medium text-ink no-underline hover:bg-ivory">{n.label}</Link>
            {n.children && (
              <div className="invisible absolute left-0 top-full min-w-56 rounded-md border border-line bg-paper p-2 opacity-0 shadow-lg group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                {n.children.map((c) => <Link key={c.href + c.label} href={c.href} onClick={done} className="block rounded px-3 py-2 text-sm no-underline hover:bg-ivory">{c.label}</Link>)}
              </div>
            )}
          </div>
        ))}
        <Link href="/search" onClick={done} className="ml-1 rounded px-2.5 py-2 text-sm font-medium no-underline hover:bg-ivory" aria-label="Search">Search</Link>
      </nav>
      <div className="relative lg:hidden">
        <button type="button" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)} className="flex min-h-11 cursor-pointer items-center rounded border border-navy px-4 text-sm font-semibold text-navy">{open ? "Close" : "Menu"}</button>
        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="absolute right-0 top-full mt-2 max-h-[75vh] w-72 overflow-auto rounded-md border border-line bg-paper p-2 shadow-lg">
            {nav.map((n) => (
              <div key={n.label} className="border-b border-line/60 py-1 last:border-0">
                <Link href={n.href} onClick={done} className="block px-3 py-2 font-semibold text-navy no-underline">{n.label}</Link>
                {n.children?.map((c) => <Link key={c.href + c.label} href={c.href} onClick={done} className="block px-6 py-1.5 text-sm text-slate no-underline">{c.label}</Link>)}
              </div>
            ))}
            <Link href="/search" onClick={done} className="block px-3 py-2 font-semibold text-navy no-underline">Search</Link>
            <Link href="/contact" onClick={done} className="block px-3 py-2 font-semibold text-navy no-underline">Contact</Link>
          </nav>
        )}
      </div>
    </>
  );
}
