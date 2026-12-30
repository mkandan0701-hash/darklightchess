// MODULE F - weekly content creation (draft-only).
// - Picks the top unassigned informational keywords as article topics.
// - With ANTHROPIC_API_KEY: asks Claude for an original article using a strict
//   no-invention prompt. Without it: writes a BRIEF (outline + requirements).
// - Every file is written with draft: true and reviewedBy omitted. Existing
//   files and slugs are never overwritten.
import { join } from "node:path";
import { existsSync } from "node:fs";
import { parseCsv, toCsv } from "./lib/csv.mjs";
import { DATA, REPORTS, BLOG_DIR, config, readText, writeText, slugify, yamlStr, isoWeek, today, parseFrontmatter } from "./lib/util.mjs";
import { COLUMNS } from "./keywords.mjs";
import { claudeAvailable } from "./lib/integrations.mjs";
import { polite } from "./lib/http.mjs";
import { log } from "./lib/log.mjs";

const BRIEFS_DIR = join(DATA, "..", "briefs");
export const MODEL = process.env.SEO_AGENT_MODEL || "claude-sonnet-5-5";

export const RULES = `You write for Darklight Chess Academy (Coimbatore, India; live online classes worldwide; offline classes in Coimbatore) for PARENTS and chess students.
HARD RULES:
- Original, useful, accurate. Never invent statistics, studies, quotes, student results, testimonials, awards, rankings, credentials or prices.
- Only state Darklight facts that appear in the FACTS block. If a fact is not there, leave it out.
- Cite only well-known authoritative sources you are certain exist (e.g. FIDE handbook, US Chess, ECF, CFC, Chess.com Help). If unsure, write no citation and add the line "[CITATION NEEDED]" so a human can add one.
- Start with a 40-60 word direct answer under the H1-level topic. Use question-style H2s, step-by-step lists where useful, and a comparison table only if it genuinely helps.
- Include an FAQ section with 4-6 real parent questions (### question, then a 40-80 word answer).
- Only as long as the topic needs (aim 1,200+ words only if the topic warrants it). No filler.
- End with a short CTA to book a free demo class. Make no promises about student results or search rankings.
- Output Markdown body only (no frontmatter).`;

export const FACTS = `Darklight Chess Academy: chess academy in Coimbatore, Tamil Nadu, India. Live online classes for students worldwide; offline classes at three centres in Coimbatore. Children and adults from beginner to tournament level. Beginner level starts at age 4. Free demo class available. WhatsApp +91 83001 55259. Pricing and coach details: see site pages /pricing/ and /coaches/ (do not quote numbers not given here).`;

export function frontmatter({ title, description, primaryKeyword, secondaryKeywords, category, nextStep, date }) {
  return [
    "---",
    `title: ${yamlStr(title)}`,
    `description: ${yamlStr(description)}`,
    `primaryKeyword: ${yamlStr(primaryKeyword)}`,
    "secondaryKeywords:", ...secondaryKeywords.map((k) => `  - ${yamlStr(k)}`),
    `category: ${yamlStr(category)}`,
    `readTime: "6 min read"`,
    `image: "/assets/images/stock1.jpg"`,
    `imageAlt: ${yamlStr("Illustration related to " + primaryKeyword + " (replace with a real image and descriptive alt text before publishing)")}`,
    `publishDate: ${date}`,
    `author: "Darklight Chess Academy"`,
    "nextStep:", `  href: ${yamlStr(nextStep.href)}`, `  label: ${yamlStr(nextStep.label)}`,
    "draft: true",
    "---", "",
  ].join("\n");
}

export function titleFromKeyword(k) {
  const t = k.replace(/\b\w/g, (c) => c.toUpperCase());
  return /^(what|how|is|are|why|which|does|can)\b/i.test(k) ? t + "?" : t;
}

export function brief(k, related) {
  return `## Brief (no ANTHROPIC_API_KEY was available, so no article text was generated)

**Primary keyword:** ${k.keyword}
**Intent:** ${k.search_intent}
**Market:** ${k.country}
**Target URL:** ${k.target_url}
**Related tracked keywords:** ${related.join("; ") || "none"}

### Required structure
1. Direct answer (40-60 words) right under the title.
2. Question-style H2s: definition, step-by-step, common mistakes, how to choose / what to expect.
3. FAQ with 4-6 parent questions (answers 40-80 words each).
4. Comparison table only if it genuinely helps.
5. Internal links: /courses/, /pricing/, the relevant market page, 2 related guides.
6. External references: authoritative sources a human has verified (FIDE, US Chess, ECF, CFC).
7. Image: real photo or illustration + descriptive alt text. CTA: free demo class.

### Rules
${RULES}
`;
}

async function generateBody(k, related) {
  const res = await polite("https://api.anthropic.com/v1/messages", {
    method: "POST", timeoutMs: 120000,
    headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL, max_tokens: 4096, system: RULES,
      messages: [{ role: "user", content: `FACTS:\n${FACTS}\n\nWrite the article.\nPrimary keyword: ${k.keyword}\nIntent: ${k.search_intent}\nMarket: ${k.country}\nSecondary keywords to cover naturally: ${related.join("; ")}\nInternal link targets to weave in as Markdown links: /courses/, /pricing/, ${k.target_url.replace("NEW:", "")}` }],
    }),
  });
  if (!res.ok) throw new Error(`Claude API HTTP ${res.status}`);
  return (await res.json()).content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
}

export function validateDraft(text) {
  const { data, body } = parseFrontmatter(text);
  const errs = [];
  if (!data) return ["no frontmatter"];
  for (const k of ["title", "description", "primaryKeyword", "category", "readTime", "image", "imageAlt", "publishDate"]) if (!data[k]) errs.push(`missing ${k}`);
  if (data.draft !== "true") errs.push("draft must be true");
  if (data.reviewedBy) errs.push("reviewedBy must not be set by the agent");
  if (data.description && data.description.length > 170) errs.push("description too long");
  if (/guarantee[sd]? (rank|top|#1|first page)/i.test(body)) errs.push("contains ranking guarantee");
  return errs;
}

export async function runContent() {
  const cfg = config(), date = today(), week = isoWeek();
  const kwFile = join(DATA, "keywords.csv");
  const rows = parseCsv(readText(kwFile));
  const existingSlugs = new Set((await import("node:fs")).readdirSync(BLOG_DIR).map((f) => f.replace(/\.md$/, "")));
  const candidates = rows.filter((r) => r.search_intent === "informational" && r.status.startsWith("new") && r.target_url.startsWith("NEW:/blog/"));
  const rank = { high: 0, medium: 1, low: 2 };
  candidates.sort((a, b) => rank[a.priority] - rank[b.priority]);
  const made = [];
  for (const k of candidates) {
    if (made.length >= cfg.limits.blogDraftsPerWeek) break;
    const slug = slugify(k.keyword);
    if (existingSlugs.has(slug)) { k.status = "mapped-existing"; continue; }
    const related = rows.filter((r) => r !== k && r.target_url === k.target_url).map((r) => r.keyword).slice(0, 5);
    const cat = /tournament|rating|fide/.test(k.keyword) ? "Tournaments" : /cost|price|choose|coach/.test(k.keyword) ? "For Parents" : "Learning Chess";
    const fm = frontmatter({
      title: titleFromKeyword(k.keyword), description: `Plain answers for parents: ${k.keyword}. Written by Darklight Chess Academy. (Edit before publishing.)`.slice(0, 160),
      primaryKeyword: k.keyword, secondaryKeywords: related, category: cat,
      nextStep: { href: "/contact/", label: "Book a free demo class" }, date,
    });
    // Without a generated article, write a BRIEF outside the content collection so
    // placeholder text can never reach the site or sitemap.
    let body = null;
    if (claudeAvailable()) {
      try { body = await generateBody(k, related); } catch (e) { log("error", "content", `Claude failed for "${k.keyword}": ${e.message}`); }
    }
    if (!body) {
      const bf = join(BRIEFS_DIR, slug + ".md");
      if (!existsSync(bf)) writeText(bf, brief(k, related));
      k.status = "brief-created";
      made.push({ slug, keyword: k.keyword, mode: "brief-only", file: "seo-agent/briefs/" + slug + ".md" });
      continue;
    }
    const text = fm + "\n" + body + "\n";
    const errs = validateDraft(text);
    if (errs.length) { log("error", "content", `draft for "${k.keyword}" invalid: ${errs.join(", ")}`); continue; }
    const file = join(BLOG_DIR, slug + ".md");
    if (existsSync(file)) continue; // belt and braces: never overwrite
    writeText(file, text);
    k.status = "draft-created";
    existingSlugs.add(slug);
    made.push({ slug, keyword: k.keyword, mode: claudeAvailable() ? "generated" : "brief-only" });
  }
  writeText(kwFile, toCsv(rows, COLUMNS));
  writeText(join(REPORTS, `content-${week}.md`), [
    `# Content created ${week}`, "",
    made.length ? made.map((m) => (m.mode === "brief-only" ? `- brief \`${m.file}\` for "${m.keyword}" (no article text generated)` : `- \`src/content/blog/${m.slug}.md\` (generated) for "${m.keyword}": draft: true`)).join("\n") : "No new article drafts (no eligible informational keyword left, or already created).",
    "", "All drafts are `draft: true` (excluded from the site and sitemap). To publish: a human reviews facts and references, sets `reviewedBy` only if a coach really reviewed it, replaces the placeholder image, then sets `draft: false` in a reviewed PR.",
    claudeAvailable() ? "" : "\nANTHROPIC_API_KEY is not set, so only briefs were written.",
  ].join("\n") + "\n");
  log("info", "content", `created ${made.length} drafts`);
  return { made };
}
