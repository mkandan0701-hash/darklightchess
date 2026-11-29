// Idempotency state: which module already ran for which ISO week. Re-running a
// module in the same week is a no-op unless --force is passed.
import { join } from "node:path";
import { DATA, readJson, writeJson } from "./util.mjs";

const FILE = join(DATA, "state.json");
export const loadState = () => readJson(FILE, { runs: {} });
export const saveState = (s) => writeJson(FILE, s);

export const alreadyRan = (state, module, week) => Boolean(state.runs[`${week}:${module}`]);
export function markRan(state, module, week, info = {}) {
  state.runs[`${week}:${module}`] = { at: new Date().toISOString(), ...info };
}
