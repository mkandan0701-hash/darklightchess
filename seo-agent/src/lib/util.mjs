// Small shared helpers. No dependencies.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const AGENT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const ROOT = resolve(AGENT_DIR, "..");
export const DATA = join(AGENT_DIR, "data");
export const REPORTS = join(AGENT_DIR, "reports");
export const BLOG_DIR = join(ROOT, "src", "content", "blog");

export const config = () => JSON.parse(readFileSync(join(AGENT_DIR, "config.json"), "utf8"));

export const ensureDir = (p) => mkdirSync(dirname(p), { recursive: true });
export const writeText = (p, s) => { ensureDir(p); writeFileSync(p, s); };
export const readText = (p, fallback = "") => (existsSync(p) ? readFileSync(p, "utf8") : fallback);
export const readJson = (p, fallback) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : fallback);
export const writeJson = (p, o) => writeText(p, JSON.stringify(o, null, 2) + "\n");

// Date in the agent's timezone (Asia/Kolkata), as YYYY-MM-DD.
export function today(now = new Date(), tz = "Asia/Kolkata") {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

// ISO week id like 2026-W49 for a YYYY-MM-DD date.
export function isoWeek(dateStr = today()) {
  const d = new Date(dateStr + "T00:00:00Z");
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const y = d.getUTCFullYear();
  const w = Math.ceil(((d - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return `${y}-W${String(w).padStart(2, "0")}`;
}

export const slugify = (s) =>
  s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const STOP = new Set(["a", "an", "the", "for", "to", "of", "in", "near", "me", "my", "best", "top"]);
// Order- and stopword-insensitive key, used to detect near-duplicate keywords.
export const keywordKey = (k) =>
  k.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((t) => t && !STOP.has(t)).sort().join(" ");

export function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// Minimal frontmatter parser for the blog collection (flat keys, string
// arrays, one level of nested object for nextStep). Enough to validate drafts.
export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: null, body: text };
  const data = {};
  let curKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    let r;
    if ((r = line.match(/^(\w+):\s*(.*)$/))) {
      curKey = r[1];
      const v = r[2].trim();
      data[curKey] = v === "" ? null : v.replace(/^"(.*)"$/, "$1");
    } else if ((r = line.match(/^\s+-\s+(.*)$/)) && curKey) {
      if (!Array.isArray(data[curKey])) data[curKey] = [];
      data[curKey].push(r[1].replace(/^"(.*)"$/, "$1"));
    } else if ((r = line.match(/^\s+(\w+):\s*(.*)$/)) && curKey) {
      if (typeof data[curKey] !== "object" || data[curKey] === null || Array.isArray(data[curKey])) data[curKey] = {};
      data[curKey][r[1]] = r[2].replace(/^"(.*)"$/, "$1");
    }
  }
  return { data, body: m[2] };
}

export const yamlStr = (s) => JSON.stringify(String(s));
