import { test } from "node:test";
import assert from "node:assert/strict";
import { renderMarkdown, readingMinutes, autoExcerpt } from "../lib/markdown.ts";
import { applyIntent, canEditArticle, canDeleteArticle, articleSlug, parseTags, cleanSocial, sniffImage, shareLinks } from "../lib/article-rules.ts";

test("markdown renders basics", () => {
  const h = renderMarkdown("# Title\n\nHello **bold** and *it* [site](https://a.org/x_y_z).\n\n- a\n- b\n\n> q\n\n![cap](https://x.supabase.co/a_b.jpg)");
  assert.match(h, /<h2>Title<\/h2>/); assert.match(h, /<strong>bold<\/strong>/); assert.match(h, /<em>it<\/em>/);
  assert.match(h, /<a href="https:\/\/a\.org\/x_y_z" target="_blank" rel="noopener noreferrer nofollow ugc">site<\/a>/);
  assert.match(h, /<ul><li>a<\/li><li>b<\/li><\/ul>/); assert.match(h, /<blockquote>q<\/blockquote>/); assert.match(h, /<img src="https:\/\/x\.supabase\.co\/a_b\.jpg" alt="cap"/);
});
test("markdown blocks XSS", () => {
  const bad = ["<script>alert(1)</script>", "<img src=x onerror=alert(1)>", "[x](javascript:alert(1))", "[x](JaVa\tScript:alert(1))", "![x](javascript:alert(1))", "![x](http://insecure/x.png)", '![a" onerror="alert(1)](https://a.org/b.png)', "[x](data:text/html;base64,AAA)", "[x](//evil.com)", "\u0000 <b onmouseover=1>"];
  for (const b of bad) { const h = renderMarkdown(b); const noTags = h.replace(/<\/?(p|a|h[2-4]|ul|ol|li|blockquote|strong|em|code|pre|hr)\s?\/?>/g, ""); assert.doesNotMatch(noTags, /<(?!img src="https:|a href="(https?:|mailto:|\/|#))/, b); assert.doesNotMatch(h, /href="(javascript|data|\/\/)/i, b); assert.doesNotMatch(h, /\sonerror=["']/i, b); }
  assert.match(renderMarkdown("<script>x</script>"), /&lt;script&gt;/);
});
test("reading time and excerpt", () => { assert.equal(readingMinutes("word ".repeat(1100)), 5); assert.ok(autoExcerpt("# H\n\n" + "lorem ipsum ".repeat(60)).length <= 205); });
test("workflow: contributor cannot publish, editor can", () => {
  assert.deepEqual(applyIntent("submit", "draft", false, true), { ok: true, status: "submitted" });
  assert.equal(applyIntent("publish", "draft", false, true).ok, false);
  assert.deepEqual(applyIntent("publish", null, true, true), { ok: true, status: "published" });
  assert.equal(applyIntent("save", "submitted", false, true).ok, false);
  assert.equal(applyIntent("save", "published", false, true).ok, false);
  assert.deepEqual(applyIntent("changes", "submitted", true, false), { ok: true, status: "changes_requested" });
  assert.equal(applyIntent("changes", "draft", true, false).ok, false);
  assert.deepEqual(applyIntent("unpublish", "published", true, false), { ok: true, status: "draft" });
  assert.equal(applyIntent("save", "draft", false, false).ok, false);
  assert.ok(canEditArticle(false, true, "changes_requested")); assert.ok(!canDeleteArticle(false, true, "submitted")); assert.ok(canDeleteArticle(true, false, "published"));
});
test("helpers", () => {
  assert.equal(articleSlug("Hello, World! India's AI"), "hello-world-indias-ai"); assert.deepEqual(parseTags("AI, ai, Policy ,"), ["ai", "policy"]);
  assert.equal(cleanSocial("x", "@neha"), "https://x.com/neha"); assert.equal(cleanSocial("linkedin", "linkedin.com/in/a"), "https://linkedin.com/in/a");
  assert.equal(cleanSocial("linkedin", "https://evil.com/in/a"), null); assert.equal(cleanSocial("website", "javascript:alert(1)"), null); assert.equal(cleanSocial("website", ""), "");
  assert.equal(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0, 0])), "image/jpeg"); assert.equal(sniffImage(new TextEncoder().encode("<svg onload=1> xxxxxxxxx")), null);
  assert.equal(shareLinks("A & B", "https://s.org/a").length, 6);
});
import { parseMeta, checkSource } from "../lib/external.ts";
test("external article metadata", () => {
  const m = parseMeta(`<html><head><title>X</title><meta property="og:title" content="A &amp; B: Army &quot;Tech&quot;"><meta property="og:description" content="Summary here"><meta property="og:image" content="https://substackcdn.com/i.jpg"><meta property="article:published_time" content="2026-12-01T05:00:00Z"></head>`);
  assert.equal(m.title, 'A & B: Army "Tech"'); assert.equal(m.description, "Summary here"); assert.equal(m.image, "https://substackcdn.com/i.jpg"); assert.equal(m.published, "2026-12-01T05:00:00Z");
  const ok = checkSource("https://open.substack.com/pub/generalswarroom/p/x?utm_source=share&r=47xm4w"); assert.ok(ok.ok); if (ok.ok) assert.equal(ok.url, "https://open.substack.com/pub/generalswarroom/p/x");
  assert.equal(checkSource("http://substack.com/p/x").ok, false); assert.equal(checkSource("https://evil.com/p").ok, false); assert.equal(checkSource("https://substack.com.evil.com/p").ok, false); assert.equal(checkSource("https://127.0.0.1/").ok, false);
});
import { mainHtml, htmlToMarkdown, jsonLdBody } from "../lib/htmlmd.ts";
test("full article extraction to markdown", () => {
  const filler = "Body text of the article that goes on. ".repeat(20);
  const html = `<html><body><nav>menu</nav><div class="post"><div class="available-content"><div class="body markup"><h2>Section &amp; One</h2><p>First <strong>bold</strong> and <em>it</em> with <a href="/p/other?utm=1">a link</a> and <a href="javascript:x()">bad</a>.</p><div class="captioned-image-container"><figure><a class="image-link"><img src="https://substackcdn.com/image/fetch/x_y.jpeg" alt="A chart"></a></figure></div><blockquote><p>Quoted</p></blockquote><ul><li>one</li><li>two</li></ul><p>${filler}</p><div class="subscription-widget-wrap"><div>Subscribe now</div></div><script>alert(1)</script></div></div></div><footer>f</footer></body></html>`;
  const inner = mainHtml(html); assert.ok(inner); const md = htmlToMarkdown(inner!, "https://x.substack.com/p/a");
  assert.match(md, /## Section & One/); assert.match(md, /\*\*bold\*\*/); assert.match(md, /\[a link\]\(https:\/\/x\.substack\.com\/p\/other\?utm=1\)/); assert.doesNotMatch(md, /javascript|alert|Subscribe now|menu/);
  assert.match(md, /!\[A chart\]\(https:\/\/substackcdn\.com\/image\/fetch\/x_y\.jpeg\)/); assert.match(md, /> Quoted/); assert.match(md, /- one\n- two/);
  assert.match(renderMarkdown(md), /<h2>Section &amp; One<\/h2>/);
  const ld = jsonLdBody(`<script type="application/ld+json">{"@graph":[{"articleBody":"${"para one. ".repeat(60)}\\n${"para two. ".repeat(10)}"}]}</script>`); assert.ok(ld && ld.includes("\n\n"));
});
import { readFileSync } from "node:fs";
import { ADVISORS_FALLBACK, isUpcoming, fullName } from "../lib/content/advisors.ts";
test("advisors seed matches migration and dates work", () => {
  const sql = readFileSync(new URL("../supabase/migrations/0011_advisors.sql", import.meta.url), "utf8") + readFileSync(new URL("../supabase/migrations/0012_advisor_anil_malik.sql", import.meta.url), "utf8");
  for (const a of ADVISORS_FALLBACK) { assert.ok(sql.includes(`'${a.slug}'`), a.slug); assert.ok(sql.includes(a.name.replace(/'/g, "''")), a.name); }
  assert.equal(isUpcoming({ effective_from: "2027-01-01" }, "2026-12-20"), true); assert.equal(isUpcoming({ effective_from: "2027-01-01" }, "2027-01-01"), false); assert.equal(isUpcoming({ effective_from: null }), false);
  assert.equal(fullName({ name: "Lt Gen A", honours: "PVSM" }), "Lt Gen A, PVSM");
});
import { FORMS, validate } from "../lib/forms.ts";
test("forms collect phone numbers and purpose", () => {
  for (const k of ["investor-briefing", "technology-submission", "funding", "startup-industry", "speaker-request", "admissions"]) assert.ok(FORMS[k].fields.find((f) => f.name === "phone")?.required, k);
  assert.ok(FORMS.contact.fields.find((f) => f.name === "interest")?.required); assert.ok(FORMS["investor-briefing"].fields.find((f) => f.name === "interest")?.codes?.invest);
  const base = { full_name: "A B", email: "a@b.co", organisation: "X", interest: "Explore an investment", theme: "Quantum", message: "hello", consent: "on" };
  assert.equal(validate(FORMS["investor-briefing"], { ...base, phone: "+91 98765 43210" }).ok, true);
  assert.equal(validate(FORMS["investor-briefing"], { ...base, phone: "12" }).ok, false); assert.equal(validate(FORMS["investor-briefing"], { ...base, phone: "abc" }).ok, false); assert.equal(validate(FORMS["investor-briefing"], base).ok, false);
});
