// Metrics collection (Fri/Sun), weekly report and dashboard data.
// Every number carries provenance: measured (API) or unavailable. There are no
// estimates mixed in; where an estimate is shown it is labelled "estimate".
import { join } from "node:path";
import { readdirSync, existsSync } from "node:fs";
import { parseCsv } from "./lib/csv.mjs";
import { DATA, REPORTS, AGENT_DIR, BLOG_DIR, readText, readJson, writeJson, writeText, parseFrontmatter, isoWeek, today, config } from "./lib/util.mjs";
import { gscQuery, ga4Report, ahrefsStatus } from "./lib/integrations.mjs";
import { log } from "./lib/log.mjs";

const U = "unknown";
const dirV = (r, i) => r.dimensionValues?.[i]?.value;
const metV = (r, i) => Number(r.metricValues?.[i]?.value ?? 0);

export function sumGsc(rows) {
  const clicks = rows.reduce((a, r) => a + r.clicks, 0), impressions = rows.reduce((a, r) => a + r.impressions, 0);
  const pos = impressions ? rows.reduce((a, r) => a + r.position * r.impressions, 0) / impressions : null;
  return { clicks, impressions, ctr: impressions ? clicks / impressions : null, avgPosition: pos };
}

// Google Business Profile: no API is connected, so the owner copies numbers
// from GBP -> Performance into data/gbp-insights.csv (one row per profile per
// week). A blank cell stays "unknown"; a profile with no row is "unavailable".
export const GBP_PROFILES = { "saibaba-colony": "Saibaba Colony", sowripalayam: "Sowripalayam", thoppampatti: "Thoppampatti (Kurudampalayam)" };
export const GBP_METRICS = [["profile_views", "Views"], ["searches", "Searches"], ["calls", "Calls"], ["direction_requests", "Directions"], ["website_clicks", "Website clicks"], ["rating", "Rating"], ["review_count", "Reviews"]];
const GBP_REQ = "No row in seo-agent/data/gbp-insights.csv. Copy last full week from GBP -> Performance (see seo-agent/data/gbp-insights-howto.md).";

export function collectGbp(csvText, reportDate = today()) {
  const rows = parseCsv(csvText).filter((r) => GBP_PROFILES[r.profile] && /^\d{4}-\d\d-\d\d$/.test(r.period_end));
  const num = (v) => (v !== undefined && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : U);
  const pick = (r) => r && { periodStart: r.period_start, periodEnd: r.period_end, ...Object.fromEntries(GBP_METRICS.map(([k]) => [k, num(r[k])])) };
  const profiles = {};
  for (const id of Object.keys(GBP_PROFILES)) {
    const mine = rows.filter((r) => r.profile === id).sort((a, b) => a.period_end.localeCompare(b.period_end));
    // A row older than 14 days was not updated this week: show it, flagged, but keep it out of totals.
    const stale = mine.length > 0 && (Date.parse(reportDate) - Date.parse(mine.at(-1).period_end)) / 864e5 > 14;
    profiles[id] = mine.length ? { status: "measured (manual entry)", stale, latest: pick(mine.at(-1)), previous: pick(mine.at(-2)) ?? null } : { status: "unavailable", requirement: GBP_REQ };
  }
  const any = Object.values(profiles).some((p) => p.status !== "unavailable");
  return { status: any ? "measured (manual entry)" : "unavailable", source: "GBP Performance, entered by owner", profiles };
}

function gbpSection(g) {
  const lines = ["## Google Business Profile (Coimbatore, manual entry from GBP Performance)"];
  if (!g || g.status === "unavailable") return [...lines, `Unavailable. ${GBP_REQ}`].join("\n");
  lines.push("", `| Profile | Period | ${GBP_METRICS.map(([, l]) => l).join(" | ")} |`, `|---|---|${GBP_METRICS.map(() => "---|").join("")}`);
  for (const [id, p] of Object.entries(g.profiles)) {
    if (p.status === "unavailable") { lines.push(`| ${GBP_PROFILES[id]} | unavailable |${GBP_METRICS.map(() => " |").join("")}`); continue; }
    const cell = (k) => { const c = p.latest[k], pv = p.previous?.[k]; const d = k === "rating" ? 1 : 0; return typeof pv === "number" && typeof c === "number" ? `${f(c, d)} (${pct(c, pv)})` : f(c, d); };
    lines.push(`| ${GBP_PROFILES[id]} | ${p.latest.periodStart}–${p.latest.periodEnd}${p.stale ? " (stale: not updated)" : ""} | ${GBP_METRICS.map(([k]) => cell(k)).join(" | ")} |`);
  }
  lines.push("", "Change in brackets is against that profile's previous entry. Profiles missing from the CSV are unavailable, not zero.");
  return lines.join("\n");
}

export async function collectMetrics() {
  const week = isoWeek(), date = today();
  const m = { week, date, search: { status: "unavailable" }, analytics: { status: "unavailable" }, backlinks: { status: "unavailable" }, content: {}, technical: {}, keywords: {} };

  const gscTotals = await gscQuery({ days: 7, dimensions: ["date"], rowLimit: 100 });
  if (gscTotals.status === "ok") {
    const byCountry = await gscQuery({ days: 7, dimensions: ["country"], rowLimit: 25 });
    const queries = await gscQuery({ days: 7, dimensions: ["query"], rowLimit: 100 });
    m.search = {
      status: "measured", source: gscTotals.source, ...sumGsc(gscTotals.data),
      byCountry: byCountry.status === "ok" ? byCountry.data.map((r) => ({ country: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: r.position })) : U,
      topQueries: queries.status === "ok" ? queries.data.map((r) => ({ query: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: r.position })) : U,
    };
  } else m.search = { status: "unavailable", requirement: gscTotals.requirement };

  const sessions = await ga4Report({ days: 7, dimensions: ["country"], metrics: ["sessions"] });
  const events = await ga4Report({ days: 7, dimensions: ["country", "landingPage"], metrics: ["eventCount"], eventNames: ["generate_lead", "whatsapp_click"] });
  if (sessions.status === "ok") {
    const ev = events.status === "ok" ? events.data : [];
    const sum = (name) => ev.filter((r) => dirV(r, 2) === name).reduce((a, r) => a + metV(r, 0), 0);
    m.analytics = {
      status: "measured", source: sessions.source,
      organicSessions: sessions.data.reduce((a, r) => a + metV(r, 0), 0),
      sessionsByCountry: sessions.data.map((r) => ({ country: dirV(r, 0), sessions: metV(r, 0) })),
      formSubmissions: events.status === "ok" ? sum("generate_lead") : U,
      whatsappClicks: events.status === "ok" ? sum("whatsapp_click") : U,
      leadsByLandingPage: ev.filter((r) => dirV(r, 2) === "generate_lead").map((r) => ({ country: dirV(r, 0), page: dirV(r, 1), leads: metV(r, 0) })),
      demoBookings: "unknown (no dedicated GA4 event; add a booking-confirmation event or count from the CRM)",
    };
  } else m.analytics = { status: "unavailable", requirement: sessions.requirement };

  // Per-market segments (currently Australia) for markets with gscCountry/ga4Country in config.json.
  m.markets = {};
  for (const [name, mk] of Object.entries(config().markets)) {
    if (!mk.gscCountry) continue;
    m.markets[name] = await collectMarket(mk, m.analytics);
  }

  const bl = ahrefsStatus();
  m.backlinks = bl.status === "ok" ? { status: "token-present", note: "Ahrefs fetch not implemented in this build; see automation-setup.md" } : { status: "unavailable", requirement: bl.requirement, referringDomains: U };

  m.gbp = collectGbp(readText(join(DATA, "gbp-insights.csv")), date);

  const kws = parseCsv(readText(join(DATA, "keywords.csv")));
  m.keywords = { tracked: kws.length, discoveredThisWeek: kws.filter((k) => k.date_discovered >= weekStart(date)).length, withKnownVolume: kws.filter((k) => k.volume && k.volume !== U && k.volume !== "unknown").length };
  const posts = readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md")).map((f) => parseFrontmatter(readText(join(BLOG_DIR, f))).data);
  m.content = { published: posts.filter((p) => p?.draft === "false").length, pendingDrafts: posts.filter((p) => p?.draft !== "false").length };
  const tech = readJson(join(DATA, "technical-latest.json"), null);
  m.technical = tech ? { status: "measured (static build audit)", counts: tech.counts, auditedOn: tech.date } : { status: "not yet run" };

  writeJson(join(DATA, "metrics", `${week}.json`), m);
  log("info", "metrics", `search=${m.search.status} analytics=${m.analytics.status}`);
  return m;
}

// One market's search + lead numbers. GA4 figures are filtered from the
// already-fetched country breakdowns, so no extra GA4 calls are made.
async function collectMarket(mk, analytics) {
  const out = { page: mk.page, search: { status: "unavailable" }, analytics: { status: "unavailable" } };
  const totals = await gscQuery({ days: 7, dimensions: ["date"], rowLimit: 100, country: mk.gscCountry });
  if (totals.status === "ok") {
    const pages = await gscQuery({ days: 7, dimensions: ["page"], rowLimit: 10, country: mk.gscCountry });
    const queries = await gscQuery({ days: 7, dimensions: ["query"], rowLimit: 25, country: mk.gscCountry });
    out.search = {
      status: "measured", ...sumGsc(totals.data),
      topPages: pages.status === "ok" ? pages.data.map((r) => ({ page: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: r.position })) : U,
      topQueries: queries.status === "ok" ? queries.data.map((r) => ({ query: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: r.position })) : U,
    };
  } else out.search = { status: "unavailable", requirement: totals.requirement };
  if (analytics.status === "measured") {
    const sessions = (analytics.sessionsByCountry ?? []).filter((r) => r.country === mk.ga4Country).reduce((a, r) => a + r.sessions, 0);
    const leadRows = (analytics.leadsByLandingPage ?? []).filter((r) => r.country === mk.ga4Country);
    const leads = leadRows.reduce((a, r) => a + r.leads, 0);
    out.analytics = { status: "measured", organicSessions: sessions, formSubmissions: leads, leadsByLandingPage: leadRows, conversionRate: sessions ? leads / sessions : null };
  }
  out.paidEnrolments = "unknown (count from the CRM; not available to this agent)";
  return out;
}

function marketSection(name, mk, prevMk) {
  const s = mk.search, a = mk.analytics;
  const lines = [`## ${name} (organic, last 7 days)`];
  if (s.status === "measured") {
    lines.push(`- Clicks: ${s.clicks} (last week ${f(prevMk?.search?.clicks)}, ${pct(s.clicks, prevMk?.search?.clicks)})`,
      `- Impressions: ${s.impressions} (last week ${f(prevMk?.search?.impressions)}, ${pct(s.impressions, prevMk?.search?.impressions)})`,
      `- Average position: ${f(s.avgPosition, 1)}`);
    if (Array.isArray(s.topPages) && s.topPages.length) lines.push("", "| Top landing page | Clicks | Impressions | Position |", "|---|---|---|---|", ...s.topPages.slice(0, 5).map((r) => `| ${r.page} | ${r.clicks} | ${r.impressions} | ${f(r.position, 1)} |`));
    if (Array.isArray(s.topQueries) && s.topQueries.length) lines.push("", "| Top query | Clicks | Impressions | Position |", "|---|---|---|---|", ...s.topQueries.slice(0, 10).map((r) => `| ${r.query} | ${r.clicks} | ${r.impressions} | ${f(r.position, 1)} |`));
  } else lines.push(`- Search Console: unavailable. ${s.requirement ?? ""}`);
  lines.push("", a.status === "measured"
    ? `- Organic sessions: ${a.organicSessions}; enquiries (generate_lead): ${a.formSubmissions}; conversion rate: ${a.conversionRate != null ? (a.conversionRate * 100).toFixed(2) + "%" : U}`
    : "- GA4: unavailable (see the GA4 section above).");
  lines.push(`- Paid enrolments from organic: ${mk.paidEnrolments}`, `- Landing page: ${mk.page}`);
  return lines.join("\n");
}

function weekStart(date) {
  const d = new Date(date + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

const pct = (a, b) => (typeof a === "number" && typeof b === "number" && b !== 0 ? `${(((a - b) / b) * 100).toFixed(0)}%` : "n/a");
const f = (v, d = 0) => (typeof v === "number" ? v.toFixed(d) : U);

export function loadHistory() {
  const dir = join(DATA, "metrics");
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((x) => /^\d{4}-W\d\d\.json$/.test(x)).sort().map((x) => readJson(join(dir, x)));
}

export function weeklyReport(cur, prev) {
  const s = cur.search, p = prev?.search, a = cur.analytics, pa = prev?.analytics;
  const row = (label, c, pv, d = 0) => `| ${label} | ${f(c, d)} | ${f(pv, d)} | ${pct(c, pv)} |`;
  return [
    `# Weekly SEO report ${cur.week}`, "", `Generated ${cur.date} (Asia/Kolkata). **Measured** = from official APIs. **unknown / unavailable** = no data source connected; nothing is estimated.`, "",
    "## Search (Google Search Console, last 7 days)",
    s.status === "measured" ? ["| Metric | This week | Last week | Change |", "|---|---|---|---|", row("Clicks", s.clicks, p?.clicks), row("Impressions", s.impressions, p?.impressions), row("CTR %", s.ctr * 100, p?.ctr != null ? p.ctr * 100 : undefined, 2), row("Avg position", s.avgPosition, p?.avgPosition, 1)].join("\n") : `Unavailable. ${s.requirement}`,
    "", "## Organic traffic and leads (GA4, last 7 days)",
    a.status === "measured" ? [`- Organic sessions: ${a.organicSessions} (last week ${f(pa?.organicSessions)})`, `- Form submissions (generate_lead): ${a.formSubmissions}`, `- WhatsApp clicks: ${a.whatsappClicks}`, `- Demo bookings: ${a.demoBookings}`,
      `- Conversion rate (leads/sessions): ${typeof a.formSubmissions === "number" && a.organicSessions ? ((a.formSubmissions / a.organicSessions) * 100).toFixed(2) + "%" : U}`].join("\n") : `Unavailable. ${a.requirement}`,
    "", gbpSection(cur.gbp),
    ...Object.entries(cur.markets ?? {}).flatMap(([name, mk]) => ["", marketSection(name, mk, prev?.markets?.[name])]),
    "", "## Backlinks / referring domains", cur.backlinks.status === "unavailable" ? `unknown. ${cur.backlinks.requirement}` : cur.backlinks.note,
    "", "## Content and keywords (counted from the repo)",
    `- Published articles: ${cur.content.published}; pending drafts awaiting review: ${cur.content.pendingDrafts}`,
    `- Keywords tracked: ${cur.keywords.tracked} (${cur.keywords.discoveredThisWeek} discovered this week; ${cur.keywords.withKnownVolume} with a known volume)`,
    "", "## Technical", cur.technical.counts ? `${cur.technical.counts.high} high / ${cur.technical.counts.medium} medium / ${cur.technical.counts.low} low issues (audit ${cur.technical.auditedOn}).` : "Audit not run yet.",
    "", "## Actions needing a human", "- Review pending drafts and open PRs from `seo-agent/` branches.", "- Connect any credential listed in `seo-agent/data/integration-requirements.md`.",
  ].join("\n") + "\n";
}

// Sum of one GBP metric across profiles for a week; null if any profile lacks it.
const gbpTotal = (h, k) => {
  const ps = Object.values(h.gbp?.profiles ?? {});
  if (!ps.length || ps.some((p) => p.stale || typeof p.latest?.[k] !== "number")) return null;
  return ps.reduce((a, p) => a + p.latest[k], 0);
};

export function monthlyRollup(history) {
  const last4 = history.slice(-4), prev4 = history.slice(-8, -4);
  const tot = (arr, fn) => (arr.length && arr.every((h) => typeof fn(h) === "number") ? arr.reduce((a, h) => a + fn(h), 0) : null);
  const rows = [["Clicks", (h) => (h.search.status === "measured" ? h.search.clicks : null)], ["Impressions", (h) => (h.search.status === "measured" ? h.search.impressions : null)], ["Organic sessions", (h) => (h.analytics.status === "measured" ? h.analytics.organicSessions : null)], ["Form submissions", (h) => (h.analytics.status === "measured" ? h.analytics.formSubmissions : null)], ["WhatsApp clicks", (h) => (h.analytics.status === "measured" ? h.analytics.whatsappClicks : null)],
    ...[["GBP calls", "calls"], ["GBP direction requests", "direction_requests"], ["GBP website clicks", "website_clicks"]].map(([l, k]) => [l, (h) => gbpTotal(h, k)])];
  return [`# Monthly comparison (last ${last4.length} weeks vs previous ${prev4.length})`, "", "| Metric | Last 4 weeks | Previous 4 weeks | Change |", "|---|---|---|---|",
    ...rows.map(([l, fn]) => `| ${l} | ${f(tot(last4, fn))} | ${f(tot(prev4, fn))} | ${pct(tot(last4, fn), tot(prev4, fn))} |`), "", "unknown = a week in the window had no measured data."].join("\n") + "\n";
}

export async function runReport() {
  const week = isoWeek();
  const cur = await collectMetrics();
  const hist = loadHistory();
  const prev = hist.filter((h) => h.week < week).pop();
  writeText(join(REPORTS, `weekly-${week}.md`), weeklyReport(cur, prev) + "\n" + monthlyRollup(hist));
  writeText(join(AGENT_DIR, "dashboard", "data.js"), `window.SEO_DATA = ${JSON.stringify({ generated: today(), history: hist })};\n`);
  return { week };
}
