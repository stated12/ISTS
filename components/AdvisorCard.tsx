import Link from "next/link";
import { fullName, isUpcoming, effectiveLabel, type Advisor } from "@/lib/content/advisors";

export function AdvisorCard({ a, hasArticles, dark = false }: { a: Advisor; hasArticles?: boolean; dark?: boolean }) {
  const up = isUpcoming(a);
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-xl border ${dark ? "border-[#b8913a]/50 bg-[#0f2347] text-ivory" : "border-line bg-paper"} shadow-sm`}>
      <div className="h-1.5 bg-gradient-to-r from-[#b8913a] via-[#f1d98b] to-[#b8913a]" aria-hidden="true" />
      <div className="flex flex-col items-center px-6 pt-7 text-center">
        {a.photo_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.photo_url} alt={`Portrait of ${a.name}`} width={240} height={240} loading="lazy" className="h-40 w-40 rounded-full object-cover object-top ring-4 ring-[#e6c46a] ring-offset-4 ring-offset-transparent" /> : <div className="h-40 w-40 rounded-full bg-line" aria-hidden="true" />}
        {up && <span className="mt-4 inline-block rounded-full bg-gradient-to-r from-[#b8913a] to-[#e6c46a] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#0b1a33]">Joining {effectiveLabel(a.effective_from!)}</span>}
        <h3 className={`mt-4 font-serif text-2xl leading-snug ${dark ? "text-ivory" : ""}`}><Link href={`/advisors/${a.slug}`} className="no-underline">{a.name}</Link></h3>
        {a.honours && <p className={`mt-1 text-sm font-semibold tracking-wide ${dark ? "text-[#e6c46a]" : "text-gold-ink"}`}>{a.honours}</p>}
        {a.designation && <p className={`mt-2 text-sm ${dark ? "text-ivory/85" : "text-slate"}`}>{a.designation}</p>}
      </div>
      <div className="mt-4 flex flex-1 flex-col px-6 pb-6">
        {a.bio && <p className={`text-sm leading-relaxed ${dark ? "text-ivory/80" : "text-slate"}`}>{a.bio.length > 230 ? `${a.bio.slice(0, 230).replace(/\s+\S*$/, "")}…` : a.bio}</p>}
        <p className="mt-auto flex flex-wrap justify-center gap-x-4 gap-y-1 pt-4 text-sm"><Link href={`/advisors/${a.slug}`} className={dark ? "text-[#e6c46a]" : ""}>Profile →</Link>{hasArticles && <Link href={`/articles/author/${a.slug}`} className={dark ? "text-[#e6c46a]" : ""}>Articles</Link>}</p>
      </div>
    </article>
  );
}
export { fullName };
