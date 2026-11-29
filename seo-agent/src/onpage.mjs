// MODULES F (non-article assets) + G (on-page checks) + H (landing page review).
// Everything here produces reports/proposals; nothing edits live pages.
import { join } from "node:path";
import { readdirSync, existsSync } from "node:fs";
import { parseCsv } from "./lib/csv.mjs";
import { DATA, ROOT, REPORTS, BLOG_DIR, config, readText, writeText, parseFrontmatter, isoWeek, today } from "./lib/util.mjs";
import { validateDraft } from "./content.mjs";
import { log } from "./lib/log.mjs";

const posts = () => readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md")).map((f) => {
  const text = readText(join(BLOG_DIR, f));
  const { data, body } = parseFrontmatter(text);
  return { slug: f.replace(/\.md$/, ""), url: `/blog/${f.replace(/\.md$/, "")}/`, data, body, text, draft: data?.draft !== "false" };
});

// ---- Wednesday: FAQ update proposal + social repurposing plan ---------------
export function runFaqAndSocial() {
  const week = isoWeek();
  const faq = parseCsv(readText(join(DATA, "faq-questions.csv"))).filter((r) => r.status === "backlog");
  const pick = faq.slice(0, 5);
  writeText(join(REPORTS, `faq-update-${week}.md`), [
    `# FAQ content update proposal ${week}`, "",
    "Add these to `/faq/` (or the listed target page) with FAQPage schema. Answers must be written or verified by the academy; the agent does not invent Darklight-specific facts (prices, timings, results).", "",
    ...pick.flatMap((q, i) => [`## ${i + 1}. ${q.question}`, `- Stage: ${q.audience_stage} | Intent: ${q.intent} | Target: ${q.target_url}`, "- Draft answer (40-60 words, direct answer first): _owner/coach to write from real course details_", "- Evidence to include: link to the relevant page; cite only verified sources", ""]),
  ].join("\n"));
  const recent = posts().filter((p) => p.data?.publishDate && Date.now() - Date.parse(p.data.publishDate) < 21 * 864e5);
  writeText(join(REPORTS, `social-plan-${week}.md`), [
    `# Social repurposing plan ${week}`, "",
    "Every post: one useful idea from the article, link to the article, soft free-demo CTA. No invented stats, results or testimonials; use real, consented student material only.", "",
    ...(recent.length ? recent : posts().filter((p) => !p.draft).slice(0, 2)).flatMap((p) => [
      `## ${p.data?.title ?? p.slug}${p.draft ? " (DRAFT: schedule only after the article is published)" : ""}`, `Link: https://www.darklightchess.com${p.url}`,
      "- **Instagram carousel (5 slides):** question hook, 3 key points from the article's headings, CTA slide.",
      "- **Short video / Reel (30-45s):** a coach answers the article's main question on camera.",
      "- **Facebook parents group post:** the direct-answer paragraph plus the link (follow group rules; no spam).",
      "- **LinkedIn / WhatsApp broadcast:** two-sentence summary + link.",
      `- **Pinterest / Google Business post (Coimbatore only):** image + one line + ${p.url}`, "",
    ]),
  ].join("\n"));
  log("info", "faq-social", `faq proposal (${pick.length}) and social plan written`);
  return { faqProposed: pick.length };
}

// ---- Thursday: draft validation, internal links, landing page of the week ---
export function internalLinkReport() {
  const all = posts();
  const kws = parseCsv(readText(join(DATA, "keywords.csv"))).filter((r) => r.target_url.startsWith("/") && r.priority !== "low");
  const sug = [];
  for (const p of all.filter((x) => !x.draft)) {
    const body = p.body.toLowerCase();
    for (const k of kws) {
      if (k.target_url === p.url || p.body.includes(`(${k.target_url})`)) continue;
      const kw = k.keyword.toLowerCase();
      if (kw.split(" ").length >= 3 && body.includes(kw)) sug.push({ from: p.url, to: k.target_url, anchor: k.keyword });
    }
  }
  const seen = new Set();
  return sug.filter((s) => !seen.has(s.from + s.to) && seen.add(s.from + s.to)).slice(0, 30);
}

export function landingChecklist(html) {
  const has = (re) => re.test(html);
  return [
    ["Clear H1", has(/<h1\b/i)], ["Free demo / assessment CTA", has(/free (demo|trial|assessment|chess)/i)],
    ["WhatsApp contact", has(/wa\.me\//i)], ["Enquiry form", has(/<form\b/i)],
    ["FAQ section + FAQPage schema", has(/FAQPage/)], ["Course / pricing details", has(/pricing|per (month|session|hour)/i)],
    ["Coach credibility (FIDE / coach info)", has(/FIDE|coach/i)], ["Breadcrumb schema", has(/BreadcrumbList/)],
    ["Real student evidence (named results)", has(/achievement|champion|winner|rated|rating/i)],
  ].map(([name, ok]) => ({ name, ok }));
}

export function runOnpage() {
  const week = isoWeek(), cfg = config();
  const all = posts();
  const draftErrs = all.filter((p) => p.draft).map((p) => ({ slug: p.slug, errs: validateDraft(p.text) })).filter((d) => d.errs.length);
  const dist = join(ROOT, "dist");
  const links = internalLinkReport();
  const markets = Object.entries(cfg.markets);
  const [mName, m] = markets[parseInt(week.split("W")[1], 10) % markets.length];
  const pageFile = join(dist, m.page.replace(/^\//, ""), "index.html");
  const check = existsSync(pageFile) ? landingChecklist(readText(pageFile)) : null;
  writeText(join(REPORTS, `onpage-${week}.md`), [
    `# On-page review ${week}`, "",
    "## Draft validation", draftErrs.length ? draftErrs.map((d) => `- ${d.slug}: ${d.errs.join("; ")}`).join("\n") : `All ${all.filter((p) => p.draft).length} drafts pass frontmatter/guardrail checks (draft: true, no reviewedBy, no ranking guarantees).`,
    "", "## Internal linking improvements", links.length ? links.map((l) => `- In \`${l.from}\` link the phrase "${l.anchor}" to \`${l.to}\``).join("\n") : "No missed in-body link opportunities found for tracked keywords.",
    "", `## Landing page of the week: ${mName} (${m.page})`,
    check ? check.map((c) => `- [${c.ok ? "x" : " "}] ${c.name}`).join("\n") : "- dist/ page not found: run `npm run build` first.",
    "", "Checklist is a presence check on built HTML, not a quality judgement. Fix gaps with real content only (no invented testimonials or results).",
  ].join("\n") + "\n");
  log("info", "onpage", `${draftErrs.length} draft problems, ${links.length} link suggestions`);
  return { draftProblems: draftErrs.length, linkSuggestions: links.length };
}
