// MODULES D + E - AEO question database and GEO/entity checks.
// Writes data/faq-questions.csv, reports/entity-YYYY-Www.md and
// reports/geo-opportunities-YYYY-Www.md. Opportunities are LISTED only: the
// agent never submits listings, buys links or contacts anyone.
import { join } from "node:path";
import { parseCsv, toCsv } from "./lib/csv.mjs";
import { DATA, ROOT, REPORTS, readText, writeText, walk, keywordKey, isoWeek, today } from "./lib/util.mjs";
import { log } from "./lib/log.mjs";

const FAQ_COLS = ["question", "audience_stage", "intent", "target_url", "has_direct_answer_draft", "status", "source", "date_added"];
const FAQ_FILE = join(DATA, "faq-questions.csv");

// Questions parents ask before enrolling (phrasing patterns; demand is not measured).
export const PARENT_QUESTIONS = [
  ["How much do online chess classes cost for kids?", "evaluating", "commercial", "/pricing/"],
  ["Is a free chess demo class really free?", "evaluating", "transactional", "/contact/"],
  ["What age can my child start chess classes?", "researching", "informational", "/blog/what-age-should-a-child-start-chess-lessons/"],
  ["Are online chess classes as good as in-person classes?", "researching", "informational", "/blog/are-online-chess-classes-effective/"],
  ["Should my child take private or group chess lessons?", "evaluating", "commercial", "/blog/private-vs-group-chess-lessons/"],
  ["How do I know if a chess coach is qualified?", "evaluating", "informational", "/blog/how-to-choose-an-online-chess-coach/"],
  ["Which class timings suit my time zone?", "ready-to-book", "transactional", "/class-timings/"],
  ["How many chess classes a week does a beginner need?", "researching", "informational", "/courses/"],
  ["Will my child be able to play tournaments after these classes?", "evaluating", "commercial", "/tournament-chess-coaching/"],
  ["What does a first chess lesson look like for a 5 year old?", "researching", "informational", "/chess-classes-for-young-kids/"],
  ["Do you offer sibling or family discounts?", "ready-to-book", "transactional", "/pricing/"],
  ["Is chess suitable for homeschoolers, and when are classes held?", "evaluating", "commercial", "/homeschool-chess-classes/"],
  ["Are there offline chess classes in Coimbatore?", "ready-to-book", "transactional", "/chess-classes-coimbatore/"],
  ["How do I get a chess rating for my child?", "researching", "informational", "/blog/us-chess-ratings-explained-for-parents/"],
  ["What do I need at home for online chess classes?", "ready-to-book", "informational", "/faq/"],
  ["How do I know my child is making progress in chess?", "post-enrolment-consideration", "informational", "/courses/"],
];

export function buildFaqDb(existing, naRows, date) {
  const seen = new Set(existing.map((r) => keywordKey(r.question)));
  const add = [];
  const push = (q, stage, intent, url, hasDraft, source) => {
    const k = keywordKey(q);
    if (!k || seen.has(k)) return;
    seen.add(k);
    add.push({ question: q, audience_stage: stage, intent, target_url: url, has_direct_answer_draft: hasDraft, status: "backlog", source, date_added: date });
  };
  for (const r of naRows) push(r.question, "researching", r.dominant_intent || "informational", r.target_page, r["direct_answer_draft (40-60 words; owner/coach to verify)"] ? "yes (needs owner verification)" : "no", "docs/na-seo/aeo-questions.csv");
  for (const [q, stage, intent, url] of PARENT_QUESTIONS) push(q, stage, intent, url, "no", "agent pattern list (demand not measured)");
  return [...existing, ...add];
}

export function checkEntity(files) {
  const consts = files.consts;
  const phone = consts.match(/PHONE_DISPLAY\s*=\s*"([^"]+)"/)?.[1];
  const email = consts.match(/EMAIL\s*=\s*"([^"]+)"/)?.[1];
  const digits = (s) => s.replace(/\D/g, "");
  const findings = [];
  for (const [file, text] of Object.entries(files.texts)) {
    for (const m of text.matchAll(/\+91[\s-]?\d[\d\s-]{8,13}\d/g)) if (phone && digits(m[0]) !== digits(phone)) findings.push({ file, issue: `different Indian phone number "${m[0].trim()}" (canonical ${phone})` });
    for (const m of text.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)) if (email && m[0].toLowerCase() !== email.toLowerCase() && !/example|schema|sentry|u003e|\.(png|jpg|svg|webp)$/i.test(m[0])) findings.push({ file, issue: `different email "${m[0]}" (canonical ${email})` });
    for (const m of text.matchAll(/dark\s+light\s+chess(?:\s+academy)?|darklight\s+chess\s+club|dark-?light\s+academy/gi)) findings.push({ file, issue: `name variant "${m[0]}" (canonical "Darklight Chess Academy")` });
    for (const m of text.matchAll(/https?:\/\/(?:www\.)?darklightchess\.com/g)) if (m[0] !== "https://www.darklightchess.com") findings.push({ file, issue: `non-canonical host "${m[0]}" (canonical https://www.darklightchess.com)` });
  }
  const seen = new Set();
  return findings.filter((f) => !seen.has(f.file + f.issue) && seen.add(f.file + f.issue));
}

const DIRECTORY_IDEAS = [
  ["Google Business Profile (Coimbatore centres)", "Claim/verify only for physical locations you staff. Needs verification by Google; check eligibility. No profile for online-only audiences."],
  ["Chess federation / association directories (e.g. Tamil Nadu State Chess Association, AICF, US Chess affiliate lists, ECF, Chess Australia)", "Check each body's own listing rules; list only if Darklight genuinely qualifies."],
  ["Education & after-school directories in target markets", "Choose directories with editorial review; avoid pay-for-link or link-farm directories."],
  ["Homeschool resource lists (US/Canada/UK)", "Submit the free-demo homeschool offer through each site's own form; disclose accurately."],
  ["Local Coimbatore business listings (e.g. Justdial, Sulekha, Bing Places)", "Use the exact NAP from src/consts.ts."],
  ["Guest posts on parenting, education or chess-improvement blogs", "Pitch only with an original, expert, first-hand angle; no paid placements."],
  ["Partnerships: schools, libraries, chess clubs, home-education groups", "Genuine partnership first; links/mentions follow naturally."],
  ["Chess tournament organisers (sponsor/partner mentions)", "Only where there is a real relationship."],
];

export async function runAeoGeo() {
  const date = today(), week = isoWeek();
  const existing = parseCsv(readText(FAQ_FILE));
  const na = parseCsv(readText(join(ROOT, "docs", "na-seo", "aeo-questions.csv")));
  const rows = buildFaqDb(existing, na, date);
  writeText(FAQ_FILE, toCsv(rows, FAQ_COLS));

  const texts = {};
  for (const f of [...walk(join(ROOT, "src")), ...walk(join(ROOT, "public")).filter((p) => /\.(txt|html|xml)$/.test(p))]) {
    if (/\.(astro|ts|md|txt|html|xml)$/.test(f) && !/consts\.ts$/.test(f)) texts[f.replace(ROOT + "\\", "").replace(ROOT + "/", "")] = readText(f);
  }
  const findings = checkEntity({ consts: readText(join(ROOT, "src", "consts.ts")), texts });
  writeText(join(REPORTS, `entity-${week}.md`), [
    `# Brand entity consistency ${week}`, "", "Canonical values come from `src/consts.ts` (single source of truth).", "",
    findings.length ? findings.map((f) => `- \`${f.file}\`: ${f.issue}`).join("\n") : "No inconsistencies found in src/ and public/.",
    "", "Known open items from earlier research (docs/na-seo): conflicting student-count (70 vs 500+) and country-count (30 vs 24) claims. Resolve with the owner and verified numbers.",
  ].join("\n") + "\n");

  const prospects = parseCsv(readText(join(ROOT, "docs", "na-seo", "backlink-prospects.csv")));
  writeText(join(REPORTS, `geo-opportunities-${week}.md`), [
    `# GEO opportunities ${week}`, "",
    "Legitimate opportunities only. No spam links, purchased links or fake reviews. Nothing here is submitted automatically; each needs owner action.", "",
    "## Directory / citation / partnership categories", ...DIRECTORY_IDEAS.map(([n, note]) => `- **${n}**: ${note}`),
    "", `## Researched prospects (docs/na-seo/backlink-prospects.csv, ${prospects.length} rows)`,
    ...prospects.slice(0, 15).map((p) => `- ${p.id} ${p.name} (${p.country}, relevance ${p.relevance_1to5}/5): ${p.link_or_mention_opportunity}`),
    "", "## Original-resource ideas (earn citations)",
    "- Plain-language cost guides per country with dated, sourced prices (UK/US/Canada exist; Australia/India missing).",
    "- A rating-system explainer per country (US Chess, CFC, ECF exist; add FIDE/AICF explainer for India).",
    "- A parent checklist PDF: how to choose a chess coach, using only verifiable criteria.",
  ].join("\n") + "\n");
  log("info", "aeo-geo", `faq db ${rows.length} questions, ${findings.length} entity findings`);
  return { faq: rows.length, newFaq: rows.length - existing.length, entityFindings: findings.length };
}
