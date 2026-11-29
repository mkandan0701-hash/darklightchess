// Append-only error/event log (JSON lines) so failed runs are diagnosable.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { DATA, ensureDir } from "./util.mjs";

const FILE = join(DATA, "agent.log.jsonl");
export function log(level, module, message, extra = {}) {
  const entry = { ts: new Date().toISOString(), level, module, message, ...extra };
  ensureDir(FILE);
  appendFileSync(FILE, JSON.stringify(entry) + "\n");
  const line = `[${level}] ${module}: ${message}`;
  if (level === "error") console.error(line); else console.log(line);
}
