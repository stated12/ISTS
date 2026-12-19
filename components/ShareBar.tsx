"use client";
import { useState } from "react";
import { shareLinks } from "@/lib/article-rules";
export function ShareBar({ title, url }: { title: string; url: string }) {
  const [done, setDone] = useState(false);
  const native = typeof navigator !== "undefined" && "share" in navigator;
  const cls = "rounded-full border border-line px-3 py-1.5 text-sm no-underline hover:border-navy-2";
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Share this article"><span className="text-sm font-semibold">Share</span>
      {native && <button type="button" className={cls} onClick={() => navigator.share({ title, url }).catch(() => {})}>Share…</button>}
      {shareLinks(title, url).map(([n, h]) => <a key={n} href={h} className={cls} {...(h.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{n}</a>)}
      <button type="button" className={cls} onClick={() => { navigator.clipboard?.writeText(url).then(() => { setDone(true); setTimeout(() => setDone(false), 2000); }).catch(() => {}); }}>{done ? "Link copied" : "Copy link"}</button>
    </div>
  );
}
