// MODULE C - technical SEO audit over the built site (dist/).
// Complements scripts/seo-check.mjs (which gates the build) with a prioritised,
// reportable audit. Report-only: nothing is changed automatically. Google
// indexing status and Core Web Vitals need GSC / PageSpeed credentials and are
// reported as "unavailable" otherwise.
import { join, relative, sep } from "node:path";
import { existsSync } from "node:fs";
import { ROOT, REPORTS, DATA, walk, readText, writeText, writeJson, isoWeek, today } from "./lib/util.mjs";
import { pageSpeed, gscQuery } from "./lib/integrations.mjs";
import { log } from "./lib/log.mjs";

const ORIGIN = "https://www.darklightchess.com";
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"))?.slice(2).find((x) => x !== undefined) ?? null;

export function auditHtml(path, html, ctx) {
  const issues = [];
  const add = (severity, check, msg) => issues.push({ severity, check, page: path, msg });
  const head = html.split(/<\/head>/i)[0];
  const body = html.slice(head.length);
  const title = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim();
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
  const desc = metas.map((m) => (attr(m, "name") === "description" ? attr(m, "content") : null)).find(Boolean);
  const robots = metas.map((m) => (attr(m, "name") === "robots" ? attr(m, "content") : null)).find(Boolean) ?? "";
  const canonical = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).find((l) => attr(l, "rel") === "canonical");
  const noindex = /noindex/i.test(robots);
  ctx.titles.push([path, title]); ctx.descs.push([path, desc]);

  if (!title) add("high", "title", "missing <title>");
  else if (title.length > 65) add("low", "title", `title is ${title.length} chars (may truncate in results)`);
  else if (title.length < 20) add("low", "title", `title is only ${title.length} chars`);
  if (!desc) add("high", "description", "missing meta description");
  else if (desc.length > 165) add("low", "description", `description is ${desc.length} chars`);
  else if (desc.length < 70) add("low", "description", `description is only ${desc.length} chars`);
  if (!canonical) add(noindex ? "low" : "high", "canonical", "missing canonical");
  else {
    const href = attr(canonical, "href");
    if (!href?.startsWith(ORIGIN)) add("high", "canonical", `canonical is not absolute https on ${ORIGIN}: ${href}`);
    else if (!noindex && !path.endsWith(".html") && href !== ORIGIN + path) add("medium", "canonical", `canonical ${href} differs from page URL`);
  }
  if (!metas.some((m) => attr(m, "name") === "viewport")) add("high", "mobile", "missing viewport meta");

  const h = [...body.matchAll(/<h([1-6])\b/gi)].map((m) => +m[1]);
  const h1 = h.filter((x) => x === 1).length;
  if (h1 !== 1) add(h1 === 0 ? "high" : "medium", "headings", `${h1} <h1> elements (expected 1)`);
  for (let i = 1; i < h.length; i++) if (h[i] > h[i - 1] + 1) { add("low", "headings", `heading level skips from h${h[i - 1]} to h${h[i]}`); break; }

  for (const img of body.matchAll(/<img\b[^>]*>/gi)) {
    const a = attr(img[0], "alt");
    if (a === null) add("medium", "images", `<img> without alt: ${attr(img[0], "src")}`);
    else if (a === "" && !/aria-hidden|role=["']presentation/.test(img[0])) add("low", "images", `empty alt (ok only if decorative): ${attr(img[0], "src")}`);
    if (!/\swidth=/.test(img[0]) || !/\sheight=/.test(img[0])) add("low", "cwv", `<img> without width/height (layout shift): ${attr(img[0], "src")}`);
  }

  for (const m of body.matchAll(/<a\b[^>]*\shref\s*=\s*["']([^"'#?]+)[^"']*["']/gi)) {
    const href = m[1];
    if (/^(mailto:|tel:|https?:|javascript:|\/\/)/.test(href) && !href.startsWith(ORIGIN)) continue;
    const p = href.startsWith(ORIGIN) ? href.slice(ORIGIN.length) : href;
    if (!p.startsWith("/")) continue;
    ctx.links.push([path, p]);
  }
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(m[1]); } catch { add("high", "schema", "invalid JSON-LD (does not parse)"); }
  }
  if (!/application\/ld\+json/.test(html)) add("medium", "schema", "no structured data");
  const words = body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (!noindex && words < 250) add("medium", "content", `thin page (~${words} words)`);
  if (!noindex && !/^https:\/\//.test(attr(canonical ?? "", "href") ?? "https://")) add("high", "https", "canonical is not https");
  return { issues, noindex, words };
}

export function auditSite(dist) {
  const ctx = { titles: [], descs: [], links: [] };
  const pages = new Map();
  const issues = [];
  for (const f of walk(dist).filter((x) => x.endsWith(".html"))) {
    let p = "/" + relative(dist, f).split(sep).join("/");
    p = p.endsWith("/index.html") ? p.slice(0, -"index.html".length) : p;
    const r = auditHtml(p, readText(f), ctx);
    pages.set(p, r); issues.push(...r.issues);
  }
  const exists = (p) => pages.has(p) || pages.has(p.endsWith("/") ? p : p + "/") || existsSync(join(dist, p.replace(/^\//, "")));
  const inbound = new Map();
  for (const [from, to] of ctx.links) {
    if (!exists(to)) issues.push({ severity: "high", check: "broken-link", page: from, msg: `links to ${to} which does not exist` });
    else if (from !== to) inbound.set(to, (inbound.get(to) ?? 0) + 1);
    if (!/\.[a-z0-9]+$/i.test(to) && !to.endsWith("/")) issues.push({ severity: "low", check: "redirect", page: from, msg: `link ${to} lacks trailing slash (site uses trailingSlash: always, causes a redirect)` });
  }
  for (const [p, r] of pages) if (!r.noindex && p !== "/404.html" && !inbound.get(p)) issues.push({ severity: "medium", check: "internal-links", page: p, msg: "orphan page (no internal links point to it)" });
  for (const [label, arr] of [["title", ctx.titles], ["description", ctx.descs]]) {
    const seen = new Map();
    for (const [p, v] of arr) if (v) (seen.get(v) ?? seen.set(v, []).get(v)).push(p);
    for (const [v, ps] of seen) if (ps.length > 1) issues.push({ severity: "medium", check: "duplicate", page: ps.join(", "), msg: `duplicate ${label}: "${v.slice(0, 60)}"` });
  }
  // robots.txt + sitemap
  const robots = readText(join(dist, "robots.txt"));
  if (!robots) issues.push({ severity: "high", check: "robots", page: "/robots.txt", msg: "robots.txt missing" });
  else if (!/sitemap:/i.test(robots)) issues.push({ severity: "medium", check: "robots", page: "/robots.txt", msg: "robots.txt has no Sitemap line" });
  const sm = readText(join(dist, "sitemap-0.xml"));
  if (!sm) issues.push({ severity: "high", check: "sitemap", page: "/sitemap-0.xml", msg: "sitemap-0.xml missing" });
  else {
    const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(ORIGIN, ""));
    for (const l of locs) {
      if (!pages.has(l)) issues.push({ severity: "high", check: "sitemap", page: l, msg: "sitemap URL has no built page" });
      else if (pages.get(l).noindex) issues.push({ severity: "high", check: "sitemap", page: l, msg: "noindex page listed in sitemap" });
    }
    for (const [p, r] of pages) if (!r.noindex && p !== "/404.html" && !locs.includes(p)) issues.push({ severity: "medium", check: "sitemap", page: p, msg: "indexable page missing from sitemap" });
  }
  return { pages: pages.size, issues };
}

const SEV = { high: 0, medium: 1, low: 2 };

export async function runTechnical({ dist = join(ROOT, "dist") } = {}) {
  if (!existsSync(dist)) { log("error", "technical", "dist/ missing: run `npm run build` first"); return { error: "dist missing" }; }
  const { pages, issues } = auditSite(dist);
  issues.sort((a, b) => SEV[a.severity] - SEV[b.severity] || a.check.localeCompare(b.check));
  const week = isoWeek();
  const psi = await pageSpeed(ORIGIN + "/");
  const gsc = await gscQuery({ days: 7, dimensions: ["page"], rowLimit: 5 });
  const counts = { high: 0, medium: 0, low: 0 };
  issues.forEach((i) => counts[i.severity]++);
  const lines = [
    `# Technical SEO audit ${week}`, "", `Generated ${today()} from the built site in dist/ (${pages} pages). Static analysis = measured on our own build.`, "",
    `**Issues:** ${counts.high} high, ${counts.medium} medium, ${counts.low} low`, "",
    "## Not checkable without credentials",
    psi.status === "ok" ? `- PageSpeed (home, mobile, ${psi.source}): ${JSON.stringify(psi.data)}` : `- Core Web Vitals / PageSpeed: unavailable. ${psi.requirement}`,
    gsc.status === "ok" ? "- Google Search Console connected." : `- Google indexing status: unavailable. ${gsc.requirement}`,
    "- Redirect chains and live HTTP status: checked only for internal link trailing slashes here; run a live crawl after deploy (see technical-audit.md).", "",
    "## Issues (highest severity first)", "", "| Severity | Check | Page | Detail |", "|---|---|---|---|",
    ...issues.slice(0, 200).map((i) => `| ${i.severity} | ${i.check} | ${i.page} | ${i.msg.replace(/\|/g, "/")} |`),
    issues.length > 200 ? `\n...and ${issues.length - 200} more in data/technical-latest.json` : "",
  ];
  writeText(join(REPORTS, `technical-${week}.md`), lines.join("\n") + "\n");
  writeJson(join(DATA, "technical-latest.json"), { week, date: today(), pages, counts, issues });
  log("info", "technical", `${pages} pages, issues ${JSON.stringify(counts)}`);
  return { pages, counts };
}
