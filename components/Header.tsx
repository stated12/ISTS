import Link from "next/link";
import { NAV, SITE } from "@/lib/content/site";
import { Logo } from "./Logo";
import { HeaderNav } from "./HeaderNav";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 no-underline" aria-label={`${SITE.short} home`}>
          <Logo size={46} />
          <span className="leading-tight"><span className="block font-serif text-lg font-bold text-navy">ISTS Institute</span><span className="hidden text-[11px] uppercase tracking-[0.12em] text-slate sm:block">Strategic Technology &amp; Security</span></span>
        </Link>
        <HeaderNav nav={NAV} />
      </div>
    </header>
  );
}
