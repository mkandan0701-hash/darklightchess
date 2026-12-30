// Builds seo/research/international-keywords.csv and coimbatore-keywords.csv by
// merging every keyword file the project already has with the hand-researched
// parent-problem seeds. Deterministic, no dependencies, no network.
//
//   node scripts/build-seo-keywords.mjs
//
// Volumes and difficulty are copied only when a source has a real number;
// otherwise they stay "unavailable" (no keyword tool was connected as of
// 2026-12-31: Semrush had no API units, GSC/DataForSEO not wired).
// target_exists is checked against dist/ when a build is present.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const SOURCES = [
  "seo/research/parent-problem-keywords.seed.csv", // first, so its richer rows win duplicates
  "docs/keyword-map.csv",
  "docs/na-seo/keywords-usa.csv",
  "docs/na-seo/keywords-canada.csv",
  "docs/au-seo/keywords-australia.csv",
  "research/europe/keyword-master-database.csv",
  "seo-agent/data/keywords.csv",
  "docs/audit-2026-12-mobile/05-keywords-by-country.csv",
];

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}
const esc = (v) => (/[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

const MARKET = {
  usa: "USA", us: "USA", "united states": "USA",
  uk: "UK", "united kingdom": "UK",
  australia: "Australia", au: "Australia",
  canada: "Canada", ca: "Canada",
  india: "India", in: "India",
  netherlands: "Netherlands", germany: "Germany", switzerland: "Switzerland",
  coimbatore: "Coimbatore", global: "Global",
};
const TARGET_MARKETS = new Set(["USA", "UK", "Australia", "Canada", "India", "Netherlands", "Germany", "Switzerland", "Global"]);
const COIMBATORE_AREAS = /coimbatore|saibaba|rs puram|r\.s\. puram|vadavalli|gandhipuram|peelamedu|singanallur|ramanathapuram|kovai/i;

// Parent-problem clusters (brief §4 A-F, plus G international and H local).
function cluster(kw, given) {
  if (given) return given;
  const k = kw.toLowerCase();
  if (/screen|video game|gaming|phone|tablet|bildschirm|schermtijd|ipad|device/.test(k)) return "A screen time";
  if (COIMBATORE_AREAS.test(k)) return "H local";
  if (/tournament|rating|fide|uscf|us chess|ecf|cfc|acf|dwz|knsb|scholastic|congress|rated/.test(k)) return "E tournaments";
  if (/curriculum|roadmap|progress|improv|level|syllabus|how long|how many lessons|plateau|practice/.test(k)) return "D learning progression";
  if (/coach|tutor|teacher|academy|private|1-to-1|one-to-one|group|review|best|choose|compare|vs/.test(k)) return "C coach quality";
  if (/time zone|eastern|pacific|central|mountain|weekend|after school|evening|schedule|timing|near me|homeschool|cet|gmt|aest/.test(k)) return "F scheduling";
  if (/beginner|fun|kids|children|child|young|toddler|age|benefit|brain|bored|interest/.test(k)) return "B engaging activities";
  return "G international";
}

const pick = (r, ...names) => { for (const n of names) if (r[n] && !/^(unknown|unavailable|not measured|not checked)$/i.test(r[n])) return r[n]; return ""; };

const merged = new Map();
for (const rel of SOURCES) {
  const file = join(ROOT, rel);
  if (!existsSync(file)) { console.warn(`skip (missing): ${rel}`); continue; }
  for (const r of parseCsv(readFileSync(file, "utf8"))) {
    const keyword = (r.keyword || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (!keyword) continue;
    let market = MARKET[(r.market || r.country || "").toLowerCase()] || (r.market || r.country || "Global");
    if (COIMBATORE_AREAS.test(keyword)) market = "Coimbatore";
    const key = `${keyword}|${market}`;
    const row = merged.get(key) || {
      keyword, market,
      problem_cluster: cluster(keyword, r.problem_cluster),
      intent: (r.intent || r.search_intent || "").toLowerCase(),
      target_url: r.target_url || r.recommended_target_page || r.target_page || "",
      volume: pick(r, "volume", "monthly_volume", "search_volume") || "unavailable",
      difficulty: pick(r, "difficulty", "keyword_difficulty") || "unavailable",
      evidence_tier: r.evidence_tier || "hypothesis (keyword idea; demand not validated)",
      evidence_source: r.evidence_source || "",
      notes: r.notes || "",
      sources: new Set(),
    };
    row.sources.add(rel);
    if (!row.target_url) row.target_url = r.target_url || r.recommended_target_page || r.target_page || "";
    if (!row.notes && r.notes) row.notes = r.notes;
    merged.set(key, row);
  }
}

// Does the target page exist in the current build?
const distHas = (url) => {
  const m = /^\/[^ ]*\/$/.exec(url.trim());
  if (!m) return "no (new page or unclear target)";
  if (!existsSync(join(ROOT, "dist"))) return "unchecked (no build)";
  return existsSync(join(ROOT, "dist", url, "index.html")) ? "yes" : "no";
};

const COLS = ["keyword", "market", "problem_cluster", "intent", "target_url", "target_exists", "volume", "difficulty", "evidence_tier", "evidence_source", "notes", "source_files"];
function write(rel, rows) {
  rows.sort((a, b) => a.market.localeCompare(b.market) || a.problem_cluster.localeCompare(b.problem_cluster) || a.keyword.localeCompare(b.keyword));
  const out = [COLS.join(",")];
  for (const r of rows) out.push([r.keyword, r.market, r.problem_cluster, r.intent, r.target_url, distHas(r.target_url), r.volume, r.difficulty, r.evidence_tier, r.evidence_source, r.notes, [...r.sources].join("; ")].map(esc).join(","));
  writeFileSync(join(ROOT, rel), out.join("\n") + "\n");
  console.log(`${rel}: ${rows.length} keywords`);
}

const all = [...merged.values()];
write("seo/research/international-keywords.csv", all.filter((r) => TARGET_MARKETS.has(r.market)));
write("seo/research/coimbatore-keywords.csv", all.filter((r) => r.market === "Coimbatore"));
const byCluster = {};
for (const r of all.filter((r) => TARGET_MARKETS.has(r.market) || r.market === "Coimbatore")) byCluster[r.problem_cluster] = (byCluster[r.problem_cluster] || 0) + 1;
console.log("by cluster:", byCluster);
