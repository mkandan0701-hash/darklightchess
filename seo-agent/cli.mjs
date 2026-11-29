#!/usr/bin/env node
// Darklight SEO agent CLI.  node seo-agent/cli.mjs <command> [--force]
// Commands map to the weekly schedule (see seo-agent/weekly-workflow.md).
import { isoWeek, today, config } from "./src/lib/util.mjs";
import { loadState, saveState, alreadyRan, markRan } from "./src/lib/state.mjs";
import { log } from "./src/lib/log.mjs";
import { runKeywords } from "./src/keywords.mjs";
import { runCompetitors } from "./src/competitors.mjs";
import { runTechnical } from "./src/technical.mjs";
import { runAeoGeo } from "./src/aeo-geo.mjs";
import { runContent } from "./src/content.mjs";
import { runFaqAndSocial, runOnpage } from "./src/onpage.mjs";
import { runReport } from "./src/metrics.mjs";
import { doctor, publishCheck } from "./src/doctor.mjs";

const MODULES = {
  keywords: runKeywords, competitors: runCompetitors, technical: runTechnical,
  "aeo-geo": runAeoGeo, content: runContent, "faq-social": runFaqAndSocial,
  onpage: runOnpage, report: runReport,
};
const DAYS = {
  monday: ["keywords", "competitors", "technical"],
  tuesday: ["aeo-geo"],
  wednesday: ["content", "faq-social"],
  thursday: ["onpage", "technical"],
  friday: ["technical", "onpage"],
  sunday: ["report"],
  all: ["keywords", "competitors", "technical", "aeo-geo", "content", "faq-social", "onpage", "report"],
};

const [cmd, ...flags] = process.argv.slice(2);
const force = flags.includes("--force");

async function runModule(name, state, week) {
  if (!force && alreadyRan(state, name, week)) { console.log(`skip ${name}: already ran for ${week} (use --force)`); return; }
  try {
    const t = Date.now();
    const out = await MODULES[name]();
    if (out?.error) throw new Error(out.error);
    markRan(state, name, week, { ms: Date.now() - t });
    saveState(state); // persist after each module so a later failure doesn't lose progress
    console.log(`ok ${name}`, JSON.stringify(out, (k, v) => (k === "rows" || k === "made" ? undefined : v)));
  } catch (e) {
    log("error", name, e.stack ?? String(e));
    process.exitCode = 1;
  }
}

if (cmd === "doctor") await doctor();
else if (cmd === "publish-check") publishCheck();
else if (MODULES[cmd] || DAYS[cmd]) {
  const week = isoWeek(today(new Date(), config().timezone));
  const state = loadState();
  for (const m of MODULES[cmd] ? [cmd] : DAYS[cmd]) await runModule(m, state, week);
} else {
  console.log(`Usage: node seo-agent/cli.mjs <command> [--force]
  Weekly:  monday | tuesday | wednesday | thursday | friday | sunday | all
  Modules: ${Object.keys(MODULES).join(" | ")}
  Other:   doctor (integration readiness) | publish-check (list drafts a human may publish)`);
  process.exitCode = cmd ? 1 : 0;
}
