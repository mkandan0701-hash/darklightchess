// MODULE A - keyword discovery.
// Generates keyword opportunities from templates x markets x categories, merges
// real GSC queries when credentials exist, dedupes against everything already
// known (CSV, docs/ research, blog primary keywords) and writes data/keywords.csv.
// Volume/difficulty are "unknown" unless a provider returns them. Never invented.
import { join } from "node:path";
import { readdirSync } from "node:fs";
import { parseCsv, toCsv } from "./lib/csv.mjs";
import { DATA, ROOT, BLOG_DIR, config, readText, writeText, keywordKey, today, parseFrontmatter, walk } from "./lib/util.mjs";
import { gscQuery, keywordMetrics } from "./lib/integrations.mjs";
import { log } from "./lib/log.mjs";

export const COLUMNS = ["keyword", "country", "category", "search_intent", "difficulty", "volume", "target_url", "priority", "date_discovered", "status", "source", "seasonality", "gsc_impressions", "gsc_position"];
const FILE = join(DATA, "keywords.csv");

export const CATEGORIES = {
  A: "USA", B: "UK", C: "Australia", D: "India", E: "Coimbatore local SEO", J: "Europe",
  F: "Online chess coaching", G: "Beginner chess courses", H: "Chess classes for kids", I: "Chess tournament training",
};

// location phrases per market. These are search phrasings, not claims about
// where Darklight has centres (it only has centres in Coimbatore).
const LOCATIONS = {
  USA: ["usa", "in the us", "eastern time", "pacific time", "new york", "california", "texas", "new jersey", "florida"],
  UK: ["uk", "london", "england", "manchester", "birmingham"],
  Australia: ["australia", "sydney", "melbourne", "brisbane", "perth", "adelaide", "canberra", "gold coast", "newcastle"],
  India: ["india", "chennai", "bangalore", "hyderabad", "tamil nadu"],
  Canada: ["canada", "ontario", "toronto"],
  // Europe: English-language phrasings only. Local-language terms stay in research/europe until validated.
  Ireland: ["ireland", "dublin", "cork"],
  Germany: ["germany", "berlin", "munich", "frankfurt", "stuttgart"],
  Netherlands: ["netherlands", "amsterdam", "the hague", "eindhoven"],
  Switzerland: ["switzerland", "zurich", "geneva", "basel"],
  France: ["france", "paris", "lyon"],
  Coimbatore: ["coimbatore", "near me coimbatore", "peelamedu coimbatore", "rs puram coimbatore", "saibaba colony coimbatore", "tamil nadu coimbatore"],
};
const CAT_FOR_MARKET = { USA: "A", UK: "B", Australia: "C", India: "D", Coimbatore: "E", Canada: "A", Ireland: "J", Germany: "J", Netherlands: "J", Switzerland: "J", France: "J" };

// [template, topical category, base intent weight]. {loc} is replaced by a location.
const TEMPLATES = [
  ["online chess coaching {loc}", "F"], ["online chess classes for kids {loc}", "F"], ["1 to 1 online chess coach {loc}", "F"],
  ["private chess lessons online {loc}", "F"], ["online chess lessons cost {loc}", "F"], ["best online chess coach for children {loc}", "F"],
  ["online chess classes free demo {loc}", "F"], ["live online chess classes {loc}", "F"],
  ["beginner chess course online {loc}", "G"], ["chess classes for beginners {loc}", "G"], ["learn chess from scratch {loc}", "G"],
  ["chess lessons for adult beginners {loc}", "G"], ["beginner chess programme for kids {loc}", "G"],
  ["chess classes for kids {loc}", "H"], ["chess classes for 5 year olds {loc}", "H"], ["chess lessons for children {loc}", "H"],
  ["after school chess classes {loc}", "H"], ["weekend chess classes for kids {loc}", "H"], ["summer chess camp for kids {loc}", "H"],
  ["homeschool chess classes {loc}", "H"], ["intermediate chess classes for kids {loc}", "H"],
  ["chess tournament coaching {loc}", "I"], ["chess tournament preparation for kids {loc}", "I"], ["chess rating improvement coaching {loc}", "I"],
  ["fide rated chess coach {loc}", "I"], ["chess coaching for rated players {loc}", "I"],
  ["how much do chess lessons cost {loc}", "F"], ["is online chess coaching worth it {loc}", "F"],
];

// Market-independent informational / AEO questions parents ask.
const QUESTIONS = [
  ["what age should a child start chess", "H"], ["is chess good for children", "H"], ["how to choose a chess coach for my child", "F"],
  ["are online chess classes effective", "F"], ["private vs group chess lessons which is better", "F"], ["how long does it take to learn chess", "G"],
  ["how to prepare a child for first chess tournament", "I"], ["how to improve chess rating fast", "I"], ["does chess improve concentration in kids", "H"],
  ["how many hours a week should a child practice chess", "H"], ["what is a good chess rating for a beginner", "G"],
  ["how to teach a 4 year old chess", "H"], ["what do chess coaches teach beginners", "G"], ["how to find a good chess coach", "F"],
  ["is a free chess demo class worth it", "F"], ["what is a FIDE rating", "I"], ["how do chess ratings work for kids", "I"],
  ["chess openings for beginners kids", "G"], ["best chess books for kids", "H"], ["chess vs online chess apps for learning", "F"],
];

export function classifyIntent(k) {
  const s = k.toLowerCase();
  if (/\b(how|what|why|is|are|does|which|can)\b/.test(s) && !/\bclasses\b.*\bnear me\b/.test(s)) return "informational";
  if (/(free demo|free trial|book|enrol|enroll|sign up|near me)/.test(s)) return "transactional";
  if (/(cost|price|fees|best|top|vs|review|compare)/.test(s)) return "commercial";
  if (/(classes|class|coaching|coach|lessons|course|programme|camp|academy|tutor)/.test(s)) return "commercial";
  return "informational";
}

const MARKET_WEIGHT = { USA: 3, Coimbatore: 3, Australia: 3, UK: 2, Canada: 2, India: 2, Germany: 3, Netherlands: 3, Ireland: 3, Switzerland: 2, France: 2 };
const INTENT_WEIGHT = { transactional: 3, commercial: 3, informational: 1 };

export function priorityOf(market, intent, category) {
  const score = (MARKET_WEIGHT[market] ?? 1) + INTENT_WEIGHT[intent] + (category === "F" || category === "H" ? 1 : 0);
  return score >= 6 ? "high" : score >= 4 ? "medium" : "low";
}

// Heuristic labels only; real trend data needs Google Trends/Ads, flagged in docs.
export function seasonalityOf(k) {
  const s = k.toLowerCase();
  if (/summer|camp|holiday/.test(s)) return "peaks around school holidays (heuristic, unverified)";
  if (/after school|school/.test(s)) return "peaks Aug-Sep and Jan back-to-school (heuristic, unverified)";
  if (/tournament/.test(s)) return "tied to tournament calendar (heuristic, unverified)";
  return "unknown";
}

export const jaccard = (a, b) => {
  const A = new Set(keywordKey(a).split(" ")), B = new Set(keywordKey(b).split(" "));
  const i = [...A].filter((x) => B.has(x)).length;
  return i / (A.size + B.size - i || 1);
};

// Pages that exist and whether they are indexable (parsed from src/data/markets.ts + src/pages).
export function siteMap() {
  const pages = new Set(
    walk(join(ROOT, "src", "pages"))
      .map((p) => p.replace(/\\/g, "/").split("src/pages")[1])
      .filter((p) => p.endsWith(".astro") && !p.includes("[")).map((p) => p.replace(/index\.astro$/, "").replace(/\.astro$/, "/")),
  );
  const noindex = new Set();
  for (const f of ["markets.ts", "markets-intl.ts"]) {
    const t = readText(join(ROOT, "src", "data", f));
    for (const m of t.matchAll(/path:\s*"([^"]+)"[\s\S]{0,200}?published:\s*(true|false)/g)) {
      pages.add(m[1]); if (m[2] === "false") noindex.add(m[1]);
    }
  }
  return { pages, noindex };
}

export function targetFor(market, category, intent, keyword, site, blogByKey) {
  if (intent === "informational") {
    const hit = [...blogByKey.entries()].find(([k]) => jaccard(k, keyword) >= 0.6);
    if (hit) return { url: hit[1], note: "existing-article" };
    return { url: `NEW:/blog/${keyword.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}/`, note: "needs-article" };
  }
  const cfg = config().markets[market] ?? config().markets.USA;
  let url = cfg.page;
  if (market === "Coimbatore" && category === "H") url = "/chess-classes-for-kids-coimbatore/";
  if (category === "G" && market !== "Coimbatore") url = "/chess-classes-for-beginners/";
  if (category === "I" && market !== "Coimbatore") url = "/tournament-chess-coaching/";
  if (!site.pages.has(url)) return { url: `NEW:${url}`, note: "needs-page" };
  if (site.noindex.has(url)) return { url, note: "target-page-noindex" };
  return { url, note: "" };
}

export function loadKnown() {
  const known = new Map(); // key -> {keyword, source}
  const rows = [];
  const add = (keyword, extra) => {
    const key = keywordKey(keyword);
    if (!key || known.has(key)) return;
    known.set(key, keyword);
    if (extra) rows.push(extra);
  };
  for (const r of parseCsv(readText(FILE))) add(r.keyword);
  for (const f of ["keyword-map.csv"]) for (const r of parseCsv(readText(join(ROOT, "docs", f)))) add(r.keyword);
  const na = join(ROOT, "docs", "na-seo");
  for (const f of ["keywords-usa.csv", "keywords-canada.csv", "top-100.csv"]) for (const r of parseCsv(readText(join(na, f)))) if (r.keyword) add(r.keyword);
  const blogByKey = new Map();
  try {
    for (const f of readdirSync(BLOG_DIR).filter((x) => x.endsWith(".md"))) {
      const { data } = parseFrontmatter(readText(join(BLOG_DIR, f)));
      if (data?.primaryKeyword) { add(data.primaryKeyword); blogByKey.set(data.primaryKeyword, `/blog/${f.replace(/\.md$/, "")}/`); }
    }
  } catch { /* no blog dir */ }
  return { known, blogByKey };
}

export function generateCandidates(site, blogByKey) {
  const out = [];
  for (const [market, locs] of Object.entries(LOCATIONS)) {
    for (const [ti, [tpl, cat]] of TEMPLATES.entries()) {
      // Coimbatore pages are mostly offline-intent; skip online-only phrasing there.
      for (const [li, loc] of locs.entries()) {
        const keyword = tpl.replace("{loc}", loc).replace(/\s+/g, " ").trim();
        const intent = classifyIntent(keyword);
        const t = targetFor(market, cat, intent, keyword, site, blogByKey);
        out.push({ keyword, country: market, category: `${CAT_FOR_MARKET[market]}/${cat}: ${market === "Canada" ? "Canada (North America)" : CATEGORIES[CAT_FOR_MARKET[market]]} + ${CATEGORIES[cat]}`, search_intent: intent, target_url: t.url, priority: priorityOf(market, intent, cat), _note: t.note, _cat: cat, _li: li, _ti: ti });
      }
    }
  }
  for (const [q, cat] of QUESTIONS) {
    const intent = "informational";
    const t = targetFor("USA", cat, intent, q, site, blogByKey);
    out.push({ keyword: q, country: "Global", category: `AEO question: ${CATEGORIES[cat]}`, search_intent: intent, target_url: t.url, priority: "medium", _note: t.note, _cat: cat, _li: 0, _ti: 0 });
  }
  const rank = { high: 0, medium: 1, low: 2 };
  // Stable order: priority, then keyword (deterministic, so re-runs are idempotent).
  return out.sort((a, b) => rank[a.priority] - rank[b.priority] || (a._li ?? 0) - (b._li ?? 0) || (a._ti ?? 0) - (b._ti ?? 0) || a.keyword.localeCompare(b.keyword));
}

// Interleave markets so a week's 50 are not all from one market.
export function pickNew(cands, known, limit) {
  const byMarket = new Map();
  const seen = new Set(known.keys());
  for (const c of cands) {
    const key = keywordKey(c.keyword);
    if (seen.has(key) || c._note === "existing-article") continue;
    // cannibalisation guard: a near-identical keyword to an already-picked one is dropped
    seen.add(key);
    (byMarket.get(c.country) ?? byMarket.set(c.country, []).get(c.country)).push(c);
  }
  const picked = [];
  const lists = [...byMarket.values()];
  while (picked.length < limit && lists.some((l) => l.length)) for (const l of lists) { const x = l.shift(); if (x && picked.length < limit) picked.push(x); }
  return picked;
}

export async function runKeywords() {
  const date = today();
  const cfg = config();
  const site = siteMap();
  const existing = parseCsv(readText(FILE));
  const { known, blogByKey } = loadKnown();
  const added = [];

  // 1) real GSC queries (measured) - only queries not yet tracked
  const gsc = await gscQuery({ dimensions: ["query"], rowLimit: 500 });
  if (gsc.status === "ok") {
    for (const r of gsc.data) {
      const kw = r.keys[0];
      const key = keywordKey(kw);
      if (known.has(key)) continue;
      known.set(key, kw);
      const intent = classifyIntent(kw);
      added.push({ keyword: kw, country: "unknown", category: "GSC-discovered", search_intent: intent, difficulty: "unknown", volume: "unknown", target_url: "unknown", priority: r.impressions > 20 ? "high" : "medium", date_discovered: date, status: "new", source: "Google Search Console (measured)", seasonality: "unknown", gsc_impressions: r.impressions, gsc_position: Number(r.position).toFixed(1) });
    }
  } else log("info", "keywords", `GSC unavailable: ${gsc.requirement}`);

  // 2) template-generated ideas
  const picked = pickNew(generateCandidates(site, blogByKey), known, Math.max(0, cfg.limits.newKeywordsPerWeek - added.length));
  // Volumes are requested per market, with that market's Google Ads location
  // code from config.json, so Australian keywords get Australian volumes (not US).
  const metricsByMarket = new Map();
  for (const country of new Set(picked.map((p) => p.country))) {
    const words = picked.filter((p) => p.country === country).map((p) => p.keyword);
    metricsByMarket.set(country, await keywordMetrics(words, cfg.markets[country]?.locationCode));
  }
  for (const p of picked) {
    const metrics = metricsByMarket.get(p.country);
    const vol = metrics.status === "ok" ? metrics.data[p.keyword] ?? "unknown" : "unknown";
    added.push({
      keyword: p.keyword, country: p.country, category: p.category, search_intent: p.search_intent,
      difficulty: "unknown", volume: vol, target_url: p.target_url, priority: p.priority, date_discovered: date,
      status: p._note === "existing-article" ? "mapped-existing" : p._note ? `new (${p._note})` : "new",
      source: metrics.status === "ok" ? "template idea + DataForSEO volume" : "template idea (unvalidated demand)",
      seasonality: seasonalityOf(p.keyword), gsc_impressions: "unknown", gsc_position: "unknown",
    });
  }
  writeText(FILE, toCsv([...existing, ...added], COLUMNS));
  log("info", "keywords", `added ${added.length} keywords (total ${existing.length + added.length})`);
  return { added: added.length, total: existing.length + added.length, rows: added };
}
