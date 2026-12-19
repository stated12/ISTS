// Small, safe Markdown renderer for articles. Everything is HTML-escaped first; only a fixed set of tags is produced.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const SAFE_LINK = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;
const SAFE_IMG = /^(https:\/\/|\/(?!\/))/i;
const clean = (u: string) => u.replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
export const safeLink = (u: string) => { const c = clean(u); return SAFE_LINK.test(c) ? c : null; };
export const safeImage = (u: string) => { const c = clean(u); return SAFE_IMG.test(c) ? c : null; };

function inline(raw: string): string {
  const store: string[] = [];
  const hold = (h: string) => { store.push(h); return `\u0000${store.length - 1}\u0000`; };
  let t = esc(raw.replace(/\u0000/g, ""));
  t = t.replace(/`([^`]+)`/g, (_m, c) => hold(`<code>${c}</code>`));
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, url) => { const u = safeImage(url); return u ? hold(`<img src="${u}" alt="${alt}" loading="lazy" />`) : m; });
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, url) => {
    const u = safeLink(url); if (!u) return text;
    const ext = /^https?:/i.test(u); const inner = fmt(text);
    return hold(`<a href="${u}"${ext ? ' target="_blank" rel="noopener noreferrer nofollow ugc"' : ""}>${inner}</a>`);
  });
  t = fmt(t);
  return t.replace(/\u0000(\d+)\u0000/g, (_m, i) => store[Number(i)] ?? "").replace(/\u0000(\d+)\u0000/g, (_m, i) => store[Number(i)] ?? "");
}
function fmt(t: string) { return t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*)\*(?!\*)/g, "$1<em>$2</em>"); }

export function renderMarkdown(src: string): string {
  const lines = src.replace(/\r\n?/g, "\n").split("\n"); const out: string[] = []; let i = 0;
  const para: string[] = []; const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para.length = 0; } };
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) { flush(); const code: string[] = []; i++; while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]); i++; out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`); continue; }
    if (!l.trim()) { flush(); i++; continue; }
    const h = /^(#{1,4})\s+(.*)$/.exec(l);
    if (h) { flush(); const lv = h[1].length <= 2 ? 2 : h[1].length; out.push(`<h${lv}>${inline(h[2])}</h${lv}>`); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { flush(); out.push("<hr />"); i++; continue; }
    if (/^>\s?/.test(l)) { flush(); const q: string[] = []; while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, "")); out.push(`<blockquote>${inline(q.join(" "))}</blockquote>`); continue; }
    const ul = /^\s*[-*]\s+/, ol = /^\s*\d+[.)]\s+/;
    if (ul.test(l) || ol.test(l)) { flush(); const ord = ol.test(l); const re = ord ? ol : ul; const items: string[] = []; while (i < lines.length && re.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(re, ""))}</li>`); out.push(`<${ord ? "ol" : "ul"}>${items.join("")}</${ord ? "ol" : "ul"}>`); continue; }
    para.push(l.trim()); i++;
  }
  flush(); return out.join("\n");
}
export const plainText = (md: string) => md.replace(/```[\s\S]*?```/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[#>*_`-]+/g, " ").replace(/\s+/g, " ").trim();
export const readingMinutes = (md: string) => Math.max(1, Math.round(plainText(md).split(" ").filter(Boolean).length / 220));
export const autoExcerpt = (md: string, n = 200) => { const p = plainText(md); return p.length <= n ? p : p.slice(0, n).replace(/\s+\S*$/, "") + "…"; };
