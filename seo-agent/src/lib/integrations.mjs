// Official-API adapters. Every adapter returns either
//   { status: "ok", source, data }  - measured data from the real API, or
//   { status: "unavailable", requirement } - credentials missing / call failed.
// Nothing here ever fabricates a value. NOTE: the live calls could not be
// exercised without credentials; they follow the official API shapes and the
// first real run should be checked with `node seo-agent/cli.mjs doctor`.
import { createSign } from "node:crypto";
import { polite } from "./http.mjs";
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { DATA, ensureDir } from "./util.mjs";

const REQ_FILE = join(DATA, "integration-requirements.md");
const noted = new Set();

export function requirement(id, text) {
  if (!noted.has(id)) {
    noted.add(id);
    ensureDir(REQ_FILE);
    appendFileSync(REQ_FILE, `- **${id}**: ${text}\n`);
  }
  return { status: "unavailable", requirement: `${id}: ${text}` };
}

export const unavailable = (reason) => ({ status: "unavailable", requirement: reason });

// ---- Google service-account auth (RS256 JWT, no dependencies) --------------
const b64u = (b) => Buffer.from(b).toString("base64url");
async function googleToken(scope) {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  const sa = JSON.parse(raw);
  const now = Math.floor(Date.now() / 1000);
  const claim = { iss: sa.client_email, scope, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 };
  const unsigned = `${b64u(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${b64u(JSON.stringify(claim))}`;
  const sig = createSign("RSA-SHA256").update(unsigned).sign(sa.private_key, "base64url");
  const res = await polite("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${sig}` }),
  });
  if (!res.ok) throw new Error(`Google token HTTP ${res.status}`);
  return (await res.json()).access_token;
}

const dateAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

// `country` (ISO 3166-1 alpha-3, lower case, e.g. "aus") limits results to searchers in that country.
export async function gscQuery({ days = 28, dimensions = ["query", "page"], rowLimit = 1000, country } = {}) {
  const site = process.env.GSC_SITE_URL; // e.g. sc-domain:darklightchess.com
  if (!site || !process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
    return requirement("Google Search Console", "set GOOGLE_SERVICE_ACCOUNT_JSON and GSC_SITE_URL (e.g. sc-domain:darklightchess.com) and add the service-account email as a user on the property.");
  try {
    const token = await googleToken("https://www.googleapis.com/auth/webmasters.readonly");
    // GSC data lags ~2 days.
    const res = await polite(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        startDate: dateAgo(days + 2), endDate: dateAgo(2), dimensions, rowLimit,
        ...(country ? { dimensionFilterGroups: [{ filters: [{ dimension: "country", operator: "equals", expression: country }] }] } : {}),
      }),
    });
    if (!res.ok) throw new Error(`GSC HTTP ${res.status}`);
    return { status: "ok", source: "Google Search Console API", data: (await res.json()).rows ?? [] };
  } catch (e) { return unavailable(`GSC call failed: ${e.message}`); }
}

export async function ga4Report({ days = 28, dimensions = ["country", "landingPage"], metrics = ["sessions", "eventCount"], eventNames } = {}) {
  const prop = process.env.GA4_PROPERTY_ID;
  if (!prop || !process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
    return requirement("Google Analytics 4", "set GOOGLE_SERVICE_ACCOUNT_JSON and GA4_PROPERTY_ID and grant the service account Viewer on the GA4 property. Also confirm PUBLIC_GA4_ID is set in Vercel (docs/seo-tracking.md still lists GA4 as pending).");
  try {
    const token = await googleToken("https://www.googleapis.com/auth/analytics.readonly");
    const body = {
      dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
      dimensions: dimensions.map((name) => ({ name })),
      metrics: metrics.map((name) => ({ name })),
      dimensionFilter: { filter: { fieldName: "sessionDefaultChannelGroup", stringFilter: { value: "Organic Search" } } },
    };
    if (eventNames) {
      body.dimensions.push({ name: "eventName" });
      body.dimensionFilter = { andGroup: { expressions: [body.dimensionFilter, { filter: { fieldName: "eventName", inListFilter: { values: eventNames } } }] } };
    }
    const res = await polite(`https://analyticsdata.googleapis.com/v1beta/properties/${prop}:runReport`, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`GA4 HTTP ${res.status}`);
    return { status: "ok", source: "GA4 Data API", data: (await res.json()).rows ?? [] };
  } catch (e) { return unavailable(`GA4 call failed: ${e.message}`); }
}

export async function pageSpeed(url, strategy = "mobile") {
  const key = process.env.PAGESPEED_API_KEY;
  if (!key) return requirement("PageSpeed Insights", "set PAGESPEED_API_KEY (free, Google Cloud console) to record Lighthouse and CrUX Core Web Vitals.");
  try {
    const q = new URLSearchParams({ url, strategy, key, category: "performance" });
    const res = await polite(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`, { timeoutMs: 90000 });
    if (!res.ok) throw new Error(`PSI HTTP ${res.status}`);
    const j = await res.json();
    const a = j.lighthouseResult?.audits ?? {};
    return {
      status: "ok", source: "PageSpeed Insights API (lab = Lighthouse, field = CrUX where present)",
      data: {
        performanceScore: j.lighthouseResult?.categories?.performance?.score ?? "unknown",
        lcpMs: a["largest-contentful-paint"]?.numericValue ?? "unknown",
        cls: a["cumulative-layout-shift"]?.numericValue ?? "unknown",
        tbtMs: a["total-blocking-time"]?.numericValue ?? "unknown",
        fieldCategory: j.loadingExperience?.overall_category ?? "unknown",
      },
    };
  } catch (e) { return unavailable(`PSI call failed: ${e.message}`); }
}

// DataForSEO Google Ads search-volume endpoint (paid). Difficulty is not
// returned here, so it stays "unknown" unless Ahrefs/Semrush is added.
export async function keywordMetrics(keywords, locationCode = 2840) {
  const { DATAFORSEO_LOGIN: l, DATAFORSEO_PASSWORD: p } = process.env;
  if (!l || !p) return requirement("Keyword volume provider", "set DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD (DataForSEO), or wire Ahrefs/Semrush, to fill volume. Until then volume and difficulty stay 'unknown'.");
  try {
    const res = await polite("https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live", {
      method: "POST",
      headers: { Authorization: "Basic " + Buffer.from(`${l}:${p}`).toString("base64"), "Content-Type": "application/json" },
      body: JSON.stringify([{ keywords: keywords.slice(0, 1000), location_code: locationCode, language_code: "en" }]),
    });
    if (!res.ok) throw new Error(`DataForSEO HTTP ${res.status}`);
    const rows = (await res.json()).tasks?.[0]?.result ?? [];
    return { status: "ok", source: "DataForSEO Google Ads search volume", data: Object.fromEntries(rows.map((r) => [r.keyword, r.search_volume ?? "unknown"])) };
  } catch (e) { return unavailable(`DataForSEO call failed: ${e.message}`); }
}

export function ahrefsStatus() {
  return process.env.AHREFS_API_TOKEN ? { status: "ok" } : requirement("Backlinks / referring domains", "set AHREFS_API_TOKEN (or Semrush key). Without it backlink counts and referring domains are 'unknown'. Google Search Console 'Links' report can be checked manually meanwhile.");
}

export const claudeAvailable = () => Boolean(process.env.ANTHROPIC_API_KEY);
