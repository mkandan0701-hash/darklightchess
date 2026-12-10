#!/usr/bin/env node
// Builds research/europe/keyword-master-database.csv and top-100-keywords.md.
// Run: node .claude/skills/europe-chess-growth/scripts/build-keyword-db.mjs
//
// HONESTY RULES
//  - search_volume and difficulty are "unavailable" unless a provider (GSC / DataForSEO) has
//    supplied them in seo-agent/data/keywords.csv for the same keyword. Nothing is estimated.
//  - priority_score is a transparent 1-100 heuristic (see SCORING below). It is a triage aid,
//    NOT a forecast. "Ranking opportunity" is qualitative while volume/difficulty are missing.
//  - Local-language keywords are CANDIDATES until a native speaker and a keyword tool validate them.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const OUT_DIR = join(ROOT, "research", "europe");
mkdirSync(OUT_DIR, { recursive: true });

// ---- country config ------------------------------------------------------------------------
const C = {
  UK:          { tier: 1, page: "/online-chess-classes-uk/",          cities: ["London", "Birmingham", "Manchester", "Leicester"] },
  Germany:     { tier: 1, page: "/online-chess-classes-germany/",     cities: ["Berlin", "Munich", "Frankfurt", "Stuttgart"] },
  Netherlands: { tier: 1, page: "/online-chess-classes-netherlands/", cities: ["Amsterdam", "Eindhoven", "The Hague", "Amstelveen"] },
  Switzerland: { tier: 1, page: "/online-chess-classes-europe/",      cities: ["Zurich", "Geneva", "Basel"], newPage: "NEW:/online-chess-classes-switzerland/ (recommendation, needs approval)" },
  France:      { tier: 1, page: "/online-chess-classes-europe/",      cities: ["Paris", "Lyon"], newPage: "NEW:/online-chess-classes-france/ (recommendation, needs approval)" },
  Ireland:     { tier: 1, page: "/online-chess-classes-ireland/",     cities: ["Dublin", "Cork"] },
  Sweden:      { tier: 2, page: "/online-chess-classes-europe/",      cities: ["Stockholm"] },
  Belgium:     { tier: 2, page: "/online-chess-classes-europe/",      cities: ["Brussels"] },
  Norway:      { tier: 2, page: "/online-chess-classes-europe/",      cities: ["Oslo"] },
  Italy:       { tier: 2, page: "/online-chess-classes-europe/",      cities: ["Milan"] },
  Spain:       { tier: 2, page: "/online-chess-classes-europe/",      cities: ["Madrid", "Barcelona"] },
  Austria:     { tier: 2, page: "/online-chess-classes-europe/",      cities: ["Vienna"] },
  Denmark:     { tier: 2, page: "/online-chess-classes-europe/",      cities: ["Copenhagen"] },
  Finland:     { tier: 2, page: "/online-chess-classes-europe/",      cities: ["Helsinki"] },
};
const BLOG = (slug) => `NEW:/blog/${slug}/`;
const rows = [];
const seen = new Set();
// kind: T transactional, C commercial, I informational. lang: ISO code. flags: d diaspora, l local-language, c city
function add(keyword, country, kind, { lang = "en", d = false, city = false, page, action, cat }) {
  const k = keyword.toLowerCase().trim();
  const key = `${k}|${country}`;
  if (seen.has(key)) return;
  seen.add(key);
  rows.push({ keyword: k, country, lang, kind, d, city, local: lang !== "en", page, action, cat });
}

// ---- A/B/C: English commercial + diaspora + country clusters --------------------------------
for (const [country, cfg] of Object.entries(C)) {
  const nm = country === "UK" ? "UK" : country;
  const page = cfg.page;
  const act = cfg.newPage ? "Research only; evaluate dedicated page when evidence supports it" : "Optimise existing page copy; track in GSC";
  const core = [
    [`online chess classes for kids ${nm}`, "C"], [`online chess coaching for children ${nm}`, "C"],
    [`online chess lessons for children ${nm}`, "C"], [`private chess coaching for kids ${nm}`, "C"],
    [`chess tutor for kids ${nm}`, "C"], [`online chess academy ${nm}`, "C"],
    [`chess classes for kids ${nm} free demo`, "T"], [`1 to 1 online chess coach ${nm}`, "C"],
  ];
  for (const [kw, kind] of core) add(kw, country, kind, { page: cfg.newPage ?? page, action: act, cat: "A/C: direct + country" });
  // diaspora (B): only for tier 1 + a few tier 2 where an Indian community is plausible. All are seeds to validate.
  const dia = [
    [`chess classes for indian kids ${nm}`, "C"], [`online chess coaching for indian children ${nm}`, "C"],
    [`indian chess coach ${nm}`, "C"], [`indian chess teacher online ${nm}`, "C"],
  ];
  if (cfg.tier === 1) for (const [kw, kind] of dia) add(kw, country, kind, { d: true, page: cfg.newPage ?? page, action: "Validate demand in GSC/Keyword Planner before building content", cat: "B: diaspora" });
  for (const city of cfg.cities.slice(0, cfg.tier === 1 ? 4 : 1)) {
    add(`chess classes for children ${city.toLowerCase()}`, country, "C", { city: true, page: cfg.newPage ?? page, action: "City mention inside country page where genuinely relevant (online delivery; no local venue claim)", cat: "C: city" });
    add(`chess coaching for kids ${city.toLowerCase()} online`, country, "C", { city: true, page: cfg.newPage ?? page, action: "As above", cat: "C: city" });
  }
}
// Pan-European diaspora seeds
for (const [kw, kind] of [
  ["indian chess coach in europe", "C"], ["online chess classes for indian families in europe", "C"], ["chess classes for nri kids", "C"],
  ["chess coaching for expat children", "C"], ["online chess classes for expat kids europe", "C"], ["online chess lessons in english for children europe", "C"],
  ["english speaking chess classes for kids europe", "C"], ["chess coach indian origin children abroad", "C"],
  ["best online chess academy for indian kids in europe", "C"], ["where can nri parents find online chess classes", "I"],
]) add(kw, "Europe", kind, { d: true, page: "/online-chess-classes-europe/", action: "Strengthen Europe hub; add diaspora-specific section after validation", cat: "B: diaspora" });

// ---- D: informational (parent questions) ----------------------------------------------------
const info = [
  ["what is the right age to start chess", "what-age-start-chess"], ["is chess good for children's brain development", "chess-brain-development-children"],
  ["how many chess classes should a child attend weekly", "how-many-chess-classes-per-week"], ["how can beginners learn chess", "how-beginners-learn-chess"],
  ["how to improve a child's chess rating", "improve-child-chess-rating"], ["is online chess coaching effective for children", "is-online-chess-coaching-effective"],
  ["how to prepare children for chess tournaments", "prepare-child-chess-tournament"], ["how to choose a chess coach for your child", "choose-chess-coach-child"],
  ["how can children living abroad play chess tournaments", "children-abroad-chess-tournaments"], ["how can nri parents help children learn chess online", "nri-parents-chess-online"],
  ["how much do online chess lessons cost", "online-chess-lessons-cost"], ["private vs group chess lessons for kids", "private-vs-group-chess"],
];
for (const [q, slug] of info) add(q, "Europe", "I", { page: BLOG(slug), action: "Answer-first article/FAQ (40-60 word direct answer); check existing /blog/ posts before creating", cat: "D: informational" });
for (const [q, slug, country] of [
  ["chess tournaments for children in england", "uk-chess-tournaments-children", "UK"], ["how do ecf grades work for juniors", "ecf-grades-juniors-parents", "UK"],
  ["chess clubs for kids in ireland", "chess-clubs-kids-ireland", "Ireland"], ["schachverein kinder anfänger", "schachverein-kinder", "Germany"],
]) add(q, country, "I", { lang: q.startsWith("schach") ? "de" : "en", page: BLOG(slug), action: "Candidate: validate before writing; check existing UK posts first", cat: "D: informational" });

// ---- local-language candidates (unvalidated) -------------------------------------------------
const L = [
  ["online schachunterricht für kinder", "Germany", "de", "C"], ["schachkurs online kinder", "Germany", "de", "C"], ["schachtrainer für kinder online", "Germany", "de", "C"], ["schach lernen für kinder online", "Germany", "de", "I"],
  ["online schaaklessen voor kinderen", "Netherlands", "nl", "C"], ["schaakcursus kinderen online", "Netherlands", "nl", "C"], ["schaakles kind amsterdam", "Netherlands", "nl", "C"],
  ["cours d'échecs en ligne pour enfants", "France", "fr", "C"], ["cours d'échecs enfant paris", "France", "fr", "C"], ["prof d'échecs en ligne enfant", "France", "fr", "C"],
  ["online schachunterricht kinder schweiz", "Switzerland", "de", "C"], ["cours d'échecs enfants genève", "Switzerland", "fr", "C"], ["schachkurs kinder zürich", "Switzerland", "de", "C"],
  ["cours d'échecs en ligne enfants bruxelles", "Belgium", "fr", "C"], ["schaakles online kinderen brussel", "Belgium", "nl", "C"],
  ["corsi di scacchi online per bambini", "Italy", "it", "C"], ["clases de ajedrez online para niños", "Spain", "es", "C"],
  ["schackkurs online för barn", "Sweden", "sv", "C"], ["sjakkurs online for barn", "Norway", "no", "C"], ["skakundervisning online børn", "Denmark", "da", "C"],
  ["shakkikurssi lapsille verkossa", "Finland", "fi", "C"], ["online schachkurs kinder wien", "Austria", "de", "C"],
];
for (const [kw, country, lang, kind] of L) add(kw, country, kind, { lang, page: C[country].newPage ?? C[country].page, action: "CANDIDATE: validate with native speaker + keyword tool. Do not build local-language pages unless instruction language and coaching language are aligned (lessons are in English).", cat: "C: local language (candidate)" });

// ---- scoring ---------------------------------------------------------------------------------
// intent 25 | relevance 25 | ranking opportunity 20 (qualitative) | conversion 20 | geography 10
function score(r) {
  const k = r.keyword;
  const intent = { T: 25, C: 21, I: 10 }[r.kind];
  let rel = 10;
  if (/online|live|zoom/.test(k) || r.cat.startsWith("B") || r.kind !== "I") rel += 5;
  if (/kid|child|enfant|kind|bambin|niño|barn|børn|lapsille|junior|parent|nri/.test(k)) rel += 5;
  if (r.d) rel += 5;
  if (/coach|class|lesson|cours|unterricht|kurs|les|tutor|academy|corsi|clases|schack|sjak|skak|shakki/.test(k)) rel += 3;
  rel = Math.min(25, rel);
  // Qualitative opportunity: niche (diaspora/city) > local language > broad head terms. NOT data-backed.
  let opp = 8;
  if (r.d) opp = 17; else if (r.city) opp = 13; else if (r.local) opp = 14; else if (r.kind === "I") opp = 11;
  if (r.kind === "T") opp += 2;
  opp = Math.min(20, opp);
  const conv = { T: 20, C: 16, I: 6 }[r.kind] + (r.d ? 2 : 0);
  const cfg = C[r.country];
  const geo = !cfg ? 5 : r.city ? 10 : cfg.tier === 1 ? 9 : 6;
  const parts = { intent, rel, opp, conv: Math.min(20, conv), geo };
  return { total: intent + rel + opp + parts.conv + geo, parts };
}

// ---- optional real metrics from the agent's keyword store ------------------------------------
const metrics = new Map();
const store = join(ROOT, "seo-agent", "data", "keywords.csv");
if (existsSync(store)) {
  const [h, ...ls] = readFileSync(store, "utf8").replace(/\r/g, "").split("\n").filter(Boolean);
  const cols = h.split(",");
  for (const l of ls) {
    const v = l.split(","); const o = Object.fromEntries(cols.map((c, i) => [c, v[i]]));
    if (o.volume && o.volume !== "unknown") metrics.set(o.keyword?.toLowerCase(), o);
  }
}
const compName = (r) => (r.kind === "I" ? "Informational SERP: parenting/chess blogs" : "Not measured");
const intentName = { T: "transactional", C: "commercial", I: "informational" };
const csvEsc = (s) => (/[",\n]/.test(String(s)) ? `"${String(s).replace(/"/g, '""')}"` : String(s));

const out = rows.map((r) => ({ r, s: score(r) })).sort((a, b) => b.s.total - a.s.total || a.r.keyword.localeCompare(b.r.keyword));
const head = ["keyword", "country", "language", "search_volume", "difficulty", "intent", "competition", "priority_score", "target_page", "recommended_action", "category", "metric_source", "score_breakdown(intent/relevance/opportunity/conversion/geo)"];
const lines = [head.join(",")];
for (const { r, s } of out) {
  const m = metrics.get(r.keyword);
  lines.push([
    r.keyword, r.country, r.lang, m?.volume ?? "unavailable", m?.difficulty ?? "unavailable", intentName[r.kind], compName(r), s.total,
    r.page, r.action, r.cat, m ? "provider (see seo-agent/data/keywords.csv)" : "none: no GSC/Keyword Planner/DataForSEO connected",
    `${s.parts.intent}/${s.parts.rel}/${s.parts.opp}/${s.parts.conv}/${s.parts.geo}`,
  ].map(csvEsc).join(","));
}
writeFileSync(join(OUT_DIR, "keyword-master-database.csv"), lines.join("\n") + "\n");

// top 100: cap per-country so one market does not crowd out the rest
const picked = []; const per = {};
for (const x of out) { const n = per[x.r.country] ?? 0; if (n < 14 && picked.length < 100) { picked.push(x); per[x.r.country] = n + 1; } }
for (const x of out) if (picked.length < 100 && !picked.includes(x)) picked.push(x);
picked.sort((a, b) => b.s.total - a.s.total || a.r.keyword.localeCompare(b.r.keyword));
let md = `# Top 100 keywords: Europe\n\nGenerated ${new Date().toISOString().slice(0, 10)} by \`build-keyword-db.mjs\` from \`keyword-master-database.csv\` (${rows.length} keywords).\n\n`;
md += `> **Read this first.** Search volume and difficulty are **unavailable**: no Search Console, Keyword Planner or DataForSEO credentials are connected. The score is a transparent triage heuristic (intent 25, relevance 25, ranking opportunity 20 [qualitative], conversion 20, geography 10). It is not a traffic forecast. Local-language rows are candidates pending native-speaker validation. Max 14 rows per country.\n\n`;
md += `| # | Keyword | Country | Lang | Intent | Score | Target page |\n|---|---|---|---|---|---|---|\n`;
picked.forEach(({ r, s }, i) => { md += `| ${i + 1} | ${r.keyword} | ${r.country} | ${r.lang} | ${intentName[r.kind]} | ${s.total} | ${r.page} |\n`; });
writeFileSync(join(OUT_DIR, "top-100-keywords.md"), md);
console.log(`wrote ${rows.length} keywords; top-100 ${picked.length}; real metrics matched: ${[...metrics.keys()].filter((k) => rows.some((r) => r.keyword === k)).length}`);
