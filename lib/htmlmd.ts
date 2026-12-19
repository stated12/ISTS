// Extracts the main article from an HTML page and converts it to our safe Markdown subset. Pure functions.
const dec = (s: string) => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&mdash;/g, "—").replace(/&ndash;/g, "–").replace(/&hellip;/g, "…").replace(/&rsquo;/g, "’").replace(/&lsquo;/g, "‘").replace(/&rdquo;/g, "”").replace(/&ldquo;/g, "“").replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_m, n) => String.fromCodePoint(parseInt(n, 16)));

/** Returns the inner HTML of the first element matching `open` (a regex for the opening tag), balancing nested same-name tags. */
export function takeElement(html: string, open: RegExp, tag: string): string | null {
  const m = open.exec(html); if (!m) return null; const start = m.index + m[0].length; const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi"); re.lastIndex = start; let depth = 1, x: RegExpExecArray | null;
  while ((x = re.exec(html))) { depth += x[1] ? -1 : 1; if (depth === 0) return html.slice(start, x.index); }
  return html.slice(start);
}
export function mainHtml(html: string): string | null {
  const tries: [RegExp, string][] = [[/<div[^>]*class="[^"]*\bbody markup\b[^"]*"[^>]*>/i, "div"], [/<div[^>]*class="[^"]*\bavailable-content\b[^"]*"[^>]*>/i, "div"], [/<div[^>]*class="[^"]*\b(?:entry-content|post-content|article-content|article-body|story-content|td-post-content)\b[^"]*"[^>]*>/i, "div"], [/<article\b[^>]*>/i, "article"], [/<main\b[^>]*>/i, "main"]];
  for (const [re, tag] of tries) { const r = takeElement(html, re, tag); if (r && r.replace(/<[^>]+>/g, "").trim().length > 400) return r; }
  return null;
}
export function jsonLdBody(html: string): string | null {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { try { const walk = (o: any): string | null => { if (!o || typeof o !== "object") return null; if (typeof o.articleBody === "string" && o.articleBody.length > 400) return o.articleBody; for (const v of Array.isArray(o) ? o : Object.values(o)) { const r = walk(v); if (r) return r; } return null; }; const b = walk(JSON.parse(m[1])); if (b) return dec(b).split(/\n+/).map((p) => p.trim()).filter(Boolean).join("\n\n"); } catch {} }
  return null;
}
const ABS = (u: string, base: string) => { try { return new URL(dec(u), base).toString(); } catch { return ""; } };
export function htmlToMarkdown(inner: string, base: string): string {
  let h = inner.replace(/<(script|style|svg|button|form|iframe|noscript|nav|aside|footer|video|audio)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, "");
  h = h.replace(/<div[^>]*class="[^"]*(?:subscription-widget|button-wrapper|captioned-button|paywall|share-dialog|post-ufi|poll-embed)[^"]*"[\s\S]*?<\/div>/gi, " ");
  const out: string[] = []; const lists: { ord: boolean; n: number }[] = []; const links: string[] = []; let skip = 0; let pre = false; let bq = 0;
  const re = /<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi; let m: RegExpExecArray | null;
  const push = (s: string) => out.push(s);
  while ((m = re.exec(h))) {
    if (m[4] !== undefined) { if (!skip) push(pre ? m[4] : dec(m[4]).replace(/\s+/g, " ")); continue; }
    const close = m[1] === "/"; const t = m[2].toLowerCase(); const a = m[3] ?? "";
    switch (t) {
      case "h1": case "h2": push(close ? "\n\n" : "\n\n## "); break; case "h3": case "h4": case "h5": push(close ? "\n\n" : "\n\n### "); break;
      case "p": case "div": case "section": case "figure": push(bq ? " " : "\n\n"); break; case "br": push("\n"); break; case "hr": push("\n\n---\n\n"); break;
      case "strong": case "b": push("**"); break; case "em": case "i": push("*"); break;
      case "blockquote": bq += close ? -1 : 1; if (bq < 0) bq = 0; push(close ? "\n\n" : "\n\n> "); break;
      case "ul": case "ol": if (close) { lists.pop(); push("\n\n"); } else { lists.push({ ord: t === "ol", n: 0 }); push("\n\n"); } break;
      case "li": if (!close) { const l = lists[lists.length - 1]; if (l) { l.n++; push(`\n${l.ord ? `${l.n}. ` : "- "}`); } else push("\n- "); } break;
      case "a": if (close) { const u = links.pop(); push(u ? `](${u})` : ""); } else { const href = /href\s*=\s*["']([^"']+)["']/i.exec(a)?.[1]; const u = href ? ABS(href, base) : ""; if (/^(https?:|mailto:)/i.test(u) && !/\s/.test(u)) { links.push(u.replace(/\)/g, "%29")); push("["); } else links.push(""); } break;
      case "img": { const src = /(?:data-src|src)\s*=\s*["']([^"']+)["']/i.exec(a)?.[1]; const alt = dec(/alt\s*=\s*["']([^"']*)["']/i.exec(a)?.[1] ?? "").replace(/[\[\]\n]/g, " ").trim(); const u = src ? ABS(src, base) : ""; if (/^https:\/\//i.test(u) && !/\.(gif|svg)(\?|$)/i.test(u) && !/(avatar|emoji|logo|pixel)/i.test(u)) push(`\n\n![${alt}](${u.replace(/\)/g, "%29")})\n\n`); break; }
      case "pre": pre = !close; push(close ? "\n```\n\n" : "\n\n```\n"); break;
      case "code": if (!pre) push("`"); break;
    }
  }
  let md = out.join("").replace(/\*\*\s*\*\*/g, "").replace(/\*\*([^*\n]*?)\s+\*\*/g, "**$1** ").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/\[\s*\]\([^)]*\)/g, "").trim();
  md = md.split("\n").map((l) => (/^>\s*$/.test(l) ? "" : l.replace(/^>\s+/, "> "))).join("\n").replace(/\n{3,}/g, "\n\n");
  return md;
}
export const looksPaywalled = (html: string, md: string) => md.length < 2500 && /paywall|this post is for paid subscribers|subscribe to continue reading|paid subscribers/i.test(html);
