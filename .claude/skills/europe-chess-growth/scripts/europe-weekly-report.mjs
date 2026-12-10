#!/usr/bin/env node
// Generates reports/europe/weekly/<ISO-week>.md from seo-agent/data/metrics/*.json.
//   node .claude/skills/europe-chess-growth/scripts/europe-weekly-report.mjs [--week 2026-W50] [--dry]
// Every figure is labelled MEASURED (from GSC/GA4/build audit) or UNAVAILABLE (with the reason).
// Nothing is estimated. Run `node seo-agent/cli.mjs report` first so today's metrics file exists.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const METRICS = join(ROOT, "seo-agent", "data", "metrics");
const OUT = join(ROOT, "reports", "europe", "weekly");
const cfg = JSON.parse(readFileSync(join(ROOT, "seo-agent", "config.json"), "utf8"));
const args = process.argv.slice(2);
const dry = args.includes("--dry");
const wantWeek = args.includes("--week") ? args[args.indexOf("--week") + 1] : null;

const files = existsSync(METRICS) ? readdirSync(METRICS).filter((f) => /^\d{4}-W\d{2}\.json$/.test(f)).sort() : [];
if (!files.length) { console.error("No metrics found. Run: node seo-agent/cli.mjs report"); process.exit(1); }
const load = (f) => JSON.parse(readFileSync(join(METRICS, f), "utf8"));
const idx = wantWeek ? files.indexOf(`${wantWeek}.json`) : files.length - 1;
if (idx < 0) { console.error(`No metrics file for ${wantWeek}`); process.exit(1); }
const cur = load(files[idx]);
const prev = idx >= 1 ? load(files[idx - 1]) : null;
const month = idx >= 4 ? load(files[idx - 4]) : null;
const base = idx >= 1 ? load(files[0]) : null;

const eu = Object.entries(cfg.markets).filter(([, m]) => m.region === "Europe").map(([n]) => n);
const U = "UNAVAILABLE";
const pct = (x) => (typeof x === "number" ? (x * 100).toFixed(1) + "%" : U);
const num = (x) => (typeof x === "number" ? Math.round(x * 10) / 10 : U);
const segs = (m) => eu.map((n) => [n, m?.markets?.[n]]);
const sum = (m, pick) => {
  let t = 0, any = false;
  for (const [, mk] of segs(m)) { const v = pick(mk); if (typeof v === "number") { t += v; any = true; } }
  return any ? t : null;
};
const clicks = (m) => sum(m, (mk) => mk?.search?.status === "measured" ? mk.search.clicks : undefined);
const imps = (m) => sum(m, (mk) => mk?.search?.status === "measured" ? mk.search.impressions : undefined);
const sess = (m) => sum(m, (mk) => mk?.analytics?.status === "measured" ? mk.analytics.organicSessions : undefined);
const leads = (m) => sum(m, (mk) => mk?.analytics?.status === "measured" ? mk.analytics.formSubmissions : undefined);
const delta = (a, b) => (typeof a === "number" && typeof b === "number" ? (a - b >= 0 ? "+" : "") + num(a - b) : "n/a");
const row = (label, get, fmt = num) => `| ${label} | ${fmt(get(cur)) } | ${prev ? delta(get(cur), get(prev)) : "n/a"} | ${month ? delta(get(cur), get(month)) : "n/a (needs 4+ weeks)"} | ${base ? delta(get(cur), get(base)) : "n/a (this is the baseline)"} |`;
const reqs = [...new Set(segs(cur).map(([, mk]) => mk?.search?.requirement).filter(Boolean))];
const searchOk = segs(cur).some(([, mk]) => mk?.search?.status === "measured");
const gaOk = segs(cur).some(([, mk]) => mk?.analytics?.status === "measured");

let md = `# Europe weekly report: ${cur.week}\n\nGenerated from \`seo-agent/data/metrics/${files[idx]}\` (data date ${cur.date}). Markets included: ${eu.join(", ")}.\n\n`;
md += `**How to read this:** MEASURED = pulled from Search Console / GA4 / the site build. ${U} = not connected, with the reason below. No figure is estimated. Consent Mode means EEA/UK/CH GA4 numbers are floors.\n\n`;
md += `## Data connections\n- Search Console: ${searchOk ? "MEASURED" : `${U}: ${reqs[0] ?? cur.search?.requirement ?? "not connected"}`}\n- GA4: ${gaOk ? "MEASURED" : `${U}: ${cur.analytics?.requirement ?? "not connected"}`}\n- Backlinks: ${cur.backlinks?.status === "unavailable" ? `${U}: ${cur.backlinks.requirement}` : cur.backlinks?.status}\n- Enquiry stages (qualified, demo, attendance, enrolment): UNAVAILABLE here. Come from the CRM; fill in manually below.\n\n`;
md += `## 1-4. Europe organic search totals (sum of ${eu.length} markets, last 7 days)\n| Metric | This week | vs previous week | vs 4 weeks ago | vs baseline |\n|---|---|---|---|---|\n`;
md += row("Clicks", clicks) + "\n" + row("Impressions", imps) + "\n";
const c = clicks(cur), i = imps(cur);
md += `| CTR | ${i ? pct(c / i) : U} | n/a | n/a | n/a |\n| Avg position | see per-country table (impression-weighted per market; not summed) | | | |\n\n`;
md += `## 5. Top 20 keywords (GSC queries, Europe markets)\n`;
const q = segs(cur).flatMap(([n, mk]) => (Array.isArray(mk?.search?.topQueries) ? mk.search.topQueries.map((x) => ({ ...x, n })) : [])).sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 20);
md += q.length ? `| Query | Country | Clicks | Impr. | Pos. |\n|---|---|---|---|---|\n${q.map((x) => `| ${x.query} | ${x.n} | ${x.clicks} | ${x.impressions} | ${num(x.position)} |`).join("\n")}\n\n` : `${U} (Search Console not connected).\n\n`;
md += `## 6. New keyword opportunities\n- Keywords tracked by the agent: ${cur.keywords?.tracked ?? U}; discovered this week: ${cur.keywords?.discoveredThisWeek ?? U}; with real volume: ${cur.keywords?.withKnownVolume ?? 0}.\n- Review \`seo-agent/data/keywords.csv\` (country in ${eu.join(", ")}) and \`research/europe/keyword-master-database.csv\`.\n\n`;
md += `## 7-9. Country-wise traffic and enquiries\n| Country | Clicks | Impressions | Avg pos. | Organic sessions | Form submissions (GA4) | Conv. rate |\n|---|---|---|---|---|---|---|\n`;
for (const [n, mk] of segs(cur)) {
  const s = mk?.search, a = mk?.analytics;
  md += `| ${n} | ${s?.status === "measured" ? s.clicks : U} | ${s?.status === "measured" ? s.impressions : U} | ${s?.status === "measured" ? num(s.avgPosition) : U} | ${a?.status === "measured" ? a.organicSessions : U} | ${a?.status === "measured" ? a.formSubmissions : U} | ${a?.status === "measured" ? pct(a.conversionRate) : U} |\n`;
}
md += `\nQualified leads, demo bookings, demo attendance, enrolments by country (from CRM, enter manually; exclude spam and duplicates per \`reports/europe/conversion-proposal.md\`):\n\n| Country | Enquiries | Qualified | Demos booked | Attended | Enrolled |\n|---|---|---|---|---|---|\n${eu.map((n) => `| ${n} | | | | | |`).join("\n")}\n\n`;
md += `## 12-13. Landing page and blog performance\n`;
const pages = segs(cur).flatMap(([n, mk]) => (Array.isArray(mk?.search?.topPages) ? mk.search.topPages.map((x) => ({ ...x, n })) : []));
md += pages.length ? `| Page | Country | Clicks | Impr. | Pos. |\n|---|---|---|---|---|\n${pages.map((x) => `| ${x.page} | ${x.n} | ${x.clicks} | ${x.impressions} | ${num(x.position)} |`).join("\n")}\n` : `${U} (Search Console not connected).\n`;
md += `- Blog: ${cur.content?.published ?? U} published, ${cur.content?.pendingDrafts ?? U} drafts (MEASURED from \`src/content/blog\`).\n\n`;
md += `## 14. Backlinks acquired\nUNAVAILABLE automatically. Log live links in \`research/europe/backlink-prospects.csv\` (status \`live link\`) and count them here: ___\n\n`;
md += `## 15-16. AEO / GEO observations\n- Run the GEO query log (\`research/europe/geo-strategy.md\`) and paste observations here. Label as observation, never ranking.\n- AEO: new questions discovered this week (Google PAA/autocomplete, forums): ___\n\n`;
md += `## 17. Competitor movements\nSee \`seo-agent/reports/competitors-${cur.week}.md\` (page/structure changes detected by the agent). Traffic and ranking movement: ${U} (no SEO tool).\n\n`;
md += `## 18. Technical SEO\n- Build audit (MEASURED): high ${cur.technical?.counts?.high ?? U}, medium ${cur.technical?.counts?.medium ?? U}, low ${cur.technical?.counts?.low ?? U} (audited ${cur.technical?.auditedOn ?? "n/a"}).\n- Core Web Vitals: ${U} unless \`PAGESPEED_API_KEY\` is set.\n\n`;
md += `## 19. Next week's action plan\n1. ___\n2. ___\n3. ___\n\n## Blockers\n${[!searchOk && "- Connect Search Console (GOOGLE_SERVICE_ACCOUNT_JSON, GSC_SITE_URL).", !gaOk && "- Connect GA4 (GA4_PROPERTY_ID) and set PUBLIC_GA4_ID in Vercel.", "- Owner decisions pending: see reports/europe/conversion-proposal.md and content/europe/30-day-content-calendar.md."].filter(Boolean).join("\n")}\n`;

if (dry) { console.log(md); process.exit(0); }
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, `${cur.week}.md`), md);
console.log(`wrote reports/europe/weekly/${cur.week}.md (search ${searchOk ? "measured" : "unavailable"}, analytics ${gaOk ? "measured" : "unavailable"})`);
