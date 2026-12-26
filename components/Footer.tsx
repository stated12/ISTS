import Link from "next/link";
import { SITE } from "@/lib/content/site";
import { NOTICE_VERSION } from "@/lib/content/legal";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-0 bg-navy text-ivory">
      <div className="tricolour" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3"><Logo size={56} /><p className="font-serif text-xl font-bold text-ivory">{SITE.name}</p></div>
          <p className="mt-1 text-sm text-ivory/80">{SITE.descriptor}</p>
          <p className="mt-4 max-w-prose text-sm text-ivory/80">{SITE.footer}</p>
          <p className="mt-3 max-w-prose text-xs text-ivory/70">{SITE.notAgency}</p>
        </div>
        <FooterCol title="Explore" links={[["Research", "/research"], ["Technology Observatory", "/observatory"], ["Publications", "/publications"], ["Programmes", "/programmes"], ["Events", "/events"], ["News", "/news"], ["Articles", "/articles"], ["Strategic Advisors", "/advisors"], ["Investors", "/investors"], ["Technology watchlist", "/investors/watchlist"], ["Classes & admissions", "/classes"], ["Courses (free)", "/training"], ["Defence MBA (12 weeks)", "/programmes/defence-mba"], ["Newsletter", "/newsletter"]]} />
        <FooterCol title="Institute" links={[["About", "/about"], ["Governance", "/about/governance"], ["People", "/people"], ["Collaborate", "/collaborate"], ["Join us", "/join"], ["Contact", "/contact"], ["Support us", "/support"], ["Press kit", "/press"], ["हिन्दी", "/hi"]]} />
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-4 text-xs text-ivory/70 sm:px-6">
          {[["Privacy", "/legal/privacy"], ["Payments & refunds", "/legal/refunds"], ["Terms", "/legal/terms"], ["Independence & disclaimer", "/legal/disclaimer"], ["Research ethics", "/legal/research-ethics"], ["Editorial policy & corrections", "/legal/editorial-policy"], ["Accessibility", "/legal/accessibility"]].map(([l, h]) => (
            <Link key={h} href={h} className="text-ivory/80 underline">{l}</Link>
          ))}
          <span className="ml-auto">Notice version {NOTICE_VERSION}</span>
        </div>
      </div>
    </footer>
  );
}
function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-gold">{title}</p>
      <ul className="mt-3 space-y-2 text-sm">{links.map(([l, h]) => <li key={h}><Link href={h} className="text-ivory no-underline hover:underline">{l}</Link></li>)}</ul>
    </div>
  );
}
