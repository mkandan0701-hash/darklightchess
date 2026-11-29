// `doctor` shows which integrations are configured; `publish-check` lists drafts
// ready for human publishing. Neither changes anything.
import { join } from "node:path";
import { readdirSync } from "node:fs";
import { BLOG_DIR, config, readText, parseFrontmatter } from "./lib/util.mjs";
import { validateDraft } from "./content.mjs";

const NEEDS = [
  ["Google Search Console", ["GOOGLE_SERVICE_ACCOUNT_JSON", "GSC_SITE_URL"]],
  ["Google Analytics 4", ["GOOGLE_SERVICE_ACCOUNT_JSON", "GA4_PROPERTY_ID"]],
  ["PageSpeed Insights", ["PAGESPEED_API_KEY"]],
  ["Claude API (content generation)", ["ANTHROPIC_API_KEY"]],
  ["DataForSEO (keyword volume)", ["DATAFORSEO_LOGIN", "DATAFORSEO_PASSWORD"]],
  ["Ahrefs / Semrush (backlinks)", ["AHREFS_API_TOKEN"]],
];

export async function doctor() {
  console.log(`Timezone: ${config().timezone}\nPublish approval flag: ${config().safety.publishApproved}\n`);
  for (const [name, vars] of NEEDS) {
    const missing = vars.filter((v) => !process.env[v]);
    console.log(`${missing.length ? "MISSING " : "ok      "} ${name}${missing.length ? "  needs " + missing.join(", ") : ""}`);
  }
}

export function publishCheck() {
  const cfg = config();
  if (!cfg.safety.publishApproved) { console.log("publishApproved is false in seo-agent/config.json. Nothing may be published."); return; }
  for (const f of readdirSync(BLOG_DIR).filter((x) => x.endsWith(".md"))) {
    const text = readText(join(BLOG_DIR, f));
    const { data } = parseFrontmatter(text);
    if (data?.draft === "true") console.log(`${f}: draft; ${data.reviewedBy ? "reviewed by " + data.reviewedBy : "NO reviewer recorded"}; problems: ${validateDraft(text).filter((e) => !/reviewedBy/.test(e)).join(", ") || "none"}`);
  }
  console.log("\nThe agent never sets draft: false. A human flips it in a reviewed PR.");
}
