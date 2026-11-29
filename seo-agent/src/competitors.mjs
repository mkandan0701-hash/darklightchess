// MODULE B - competitor monitoring.
// Fetches only public pages (homepage, robots.txt, sitemap), honours robots.txt
// "Disallow: /", records observable facts and diffs against last week's snapshot.
// Backlinks and ranking keywords are "unknown" without Ahrefs/Semrush.
import { join } from "node:path";
import { readdirSync } from "node:fs";
import { DATA, REPORTS, BLOG_DIR, config, readJson, writeJson, writeText, readText, parseFrontmatter, isoWeek, today } from "./lib/util.mjs";
import { polite } from "./lib/http.mjs";
import { ahrefsStatus } from "./lib/integrations.mjs";
import { jaccard } from "./keywords.mjs";
import { log } from "./lib/log.mjs";

const get = async (url, cfg) => {
  const res = await polite(url, { retries: cfg.limits.httpRetries, delayMs: cfg.limits.httpDelayMs });
  return res.ok ? await res.text() : null;
};

export const jsonLdTypes = (html) => {
  const types = new Set();
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (n) => { if (Array.isArray(n)) n.forEach(walk); else if (n && typeof n === "object") { [].concat(n["@type"] ?? []).forEach((t) => types.add(t)); Object.values(n).forEach(walk); } };
      walk(JSON.parse(m[1]));
    } catch { /* malformed JSON-LD on their site */ }
  }
  return [...types].sort();
};

export const priceMentions = (html) => {
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  return [...new Set([...text.matchAll(/(?:US\$|CA\$|\$|£|₹|Rs\.?\s?)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:\/|per)\s?(?:hr|hour|class|session|month|lesson))?/g)].map((m) => m[0].trim()))].slice(0, 8);
};

export const robotsBlocksAll = (robots) => {
  let applies = false;
  for (const line of robots.split(/\r?\n/)) {
    const l = line.trim().toLowerCase();
    if (l.startsWith("user-agent:")) applies = l.slice(11).trim() === "*";
    else if (applies && /^disallow:\s*\/\s*$/.test(l)) return true;
  }
  return false;
};

async function analyse(c, cfg) {
  const rec = { name: c.name, url: c.url, fetched: today(), status: "ok" };
  try {
    const robots = (await get(new URL("/robots.txt", c.url).href, cfg)) ?? "";
    if (robotsBlocksAll(robots)) return { ...rec, status: "skipped: robots.txt disallows automated access" };
    const html = await get(c.url, cfg);
    if (!html) return { ...rec, status: "unreachable" };
    rec.title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim() ?? "unknown";
    rec.metaDescription = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)?.[1] ?? "unknown";
    rec.schemaTypes = jsonLdTypes(html);
    rec.priceMentionsOnHome = priceMentions(html);
    rec.hasFreeTrialLanguage = /free (demo|trial|assessment|class)/i.test(html);
    const smUrls = [...robots.matchAll(/^sitemap:\s*(\S+)/gim)].map((m) => m[1]);
    const smUrl = smUrls[0] ?? new URL("/sitemap.xml", c.url).href;
    let xml = (await get(smUrl, cfg)) ?? "";
    // follow one level of sitemap index (max 4 children to stay polite)
    const kids = [...xml.matchAll(/<sitemap>[\s\S]*?<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).slice(0, 4);
    for (const k of kids) xml += (await get(k, cfg)) ?? "";
    const urls = [...xml.matchAll(/<url>[\s\S]*?<loc>([^<]+)<\/loc>(?:[\s\S]*?<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => ({ loc: m[1], lastmod: m[2] }));
    rec.sitemapUrlCount = urls.length || "unknown";
    rec.blogLikeUrls = urls.map((u) => u.loc).filter((u) => /\/(blog|guides?|articles?|learn|resources?)\//i.test(u));
    rec.recentLastmod30d = urls.filter((u) => u.lastmod && Date.now() - Date.parse(u.lastmod) < 30 * 864e5).length;
    rec.pricingPages = urls.map((u) => u.loc).filter((u) => /pric|fees|cost/i.test(u)).slice(0, 5);
    rec.backlinks = "unknown";
    rec.rankingKeywords = "unknown";
  } catch (e) {
    rec.status = `error: ${e.message}`;
    log("error", "competitors", `${c.name}: ${e.message}`);
  }
  return rec;
}

const ourTopics = () => {
  try {
    return readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md")).map((f) => parseFrontmatter(readText(join(BLOG_DIR, f))).data?.title ?? f);
  } catch { return []; }
};

export function contentGaps(snap) {
  const ours = ourTopics();
  const gaps = [];
  for (const c of snap) for (const u of c.blogLikeUrls ?? []) {
    const slug = u.replace(/\/$/, "").split("/").pop().replace(/-/g, " ");
    if (slug.split(" ").length < 3) continue;
    if (!ours.some((t) => jaccard(t, slug) >= 0.5)) gaps.push({ topic: slug, seenAt: c.name });
  }
  const seen = new Set();
  return gaps.filter((g) => !seen.has(g.topic) && seen.add(g.topic)).slice(0, 25);
}

export async function runCompetitors() {
  const cfg = config();
  const week = isoWeek();
  const snap = [];
  for (const c of cfg.competitors) snap.push(await analyse(c, cfg));
  const prevFile = readdirSync(join(DATA)).includes("competitors") ? readdirSync(join(DATA, "competitors")).filter((f) => f.endsWith(".json") && f !== `${week}.json`).sort().pop() : null;
  const prev = prevFile ? readJson(join(DATA, "competitors", prevFile), []) : [];
  writeJson(join(DATA, "competitors", `${week}.json`), snap);
  const bl = ahrefsStatus();
  const gaps = contentGaps(snap);
  const lines = [
    `# Competitor intelligence ${week}`, "",
    `Generated ${today()}. Observed from public pages only (homepage, robots.txt, sitemap). Facts are measured; blank = unknown.`,
    bl.status !== "ok" ? `\n> Backlinks, referring domains and ranking keywords: **unknown** (${bl.requirement})\n` : "",
    "| Competitor | Status | Sitemap URLs | Blog-like URLs | Changed in last 30d | Schema types | Prices on homepage | Free trial wording | Change vs last snapshot |",
    "|---|---|---|---|---|---|---|---|---|",
    ...snap.map((s) => {
      const p = prev.find((x) => x.name === s.name);
      const d = p && typeof s.sitemapUrlCount === "number" && typeof p.sitemapUrlCount === "number" ? `${s.sitemapUrlCount - p.sitemapUrlCount >= 0 ? "+" : ""}${s.sitemapUrlCount - p.sitemapUrlCount} URLs` : "first snapshot";
      return `| ${s.name} | ${s.status} | ${s.sitemapUrlCount ?? "unknown"} | ${s.blogLikeUrls?.length ?? "unknown"} | ${s.recentLastmod30d ?? "unknown"} | ${(s.schemaTypes ?? []).join(", ") || "none found"} | ${(s.priceMentionsOnHome ?? []).join("; ") || "none found"} | ${s.hasFreeTrialLanguage ? "yes" : "no/unknown"} | ${d} |`;
    }),
    "", "## Topic gaps (competitors cover a topic; no similar Darklight article)",
    "Topics only, taken from their public URL slugs. Write original content from first-hand knowledge; never reuse their wording.", "",
    ...(gaps.length ? gaps.map((g) => `- ${g.topic} (seen at ${g.seenAt})`) : ["- none detected (or sitemaps unavailable)"]),
    "", "Qualitative analysis (positioning, pricing, AEO) lives in `docs/na-seo/competitors.md`; update it when this report shows a material change.",
  ];
  writeText(join(REPORTS, `competitors-${week}.md`), lines.join("\n") + "\n");
  log("info", "competitors", `snapshot ${week}: ${snap.filter((s) => s.status === "ok").length}/${snap.length} reachable`);
  return { snapshots: snap.length, ok: snap.filter((s) => s.status === "ok").length };
}
