// Transparent, rule-based lead scoring. Heuristic only: weights are NOT learned
// from conversion data. Re-tune from real demo/enrolment outcomes (docs/lead-scoring.md).
// Pure function, shared by api/lead.js (server) and tests.

const TIER1 = ["united states", "usa", "united kingdom", "uk", "australia", "canada"];
const TIER2 = ["india", "netherlands", "germany", "switzerland"];

export function scoreLead(m = {}) {
  const reasons = [];
  let s = 0;
  const add = (pts, why) => { s += pts; reasons.push(`${pts >= 0 ? "+" : ""}${pts} ${why}`); };
  const country = String(m.country || "").toLowerCase();

  add(m.form_type === "enroll" ? 25 : 15, m.form_type === "enroll" ? "asked to enrol" : "asked for free demo");

  const age = String(m.age || "");
  if (/^(4|7|10|13)\D/.test(age)) add(20, "child in core 4-17 age range");
  else if (/adult/i.test(age)) add(5, "adult learner");

  if (TIER1.includes(country)) add(15, "tier-1 market");
  else if (TIER2.includes(country)) add(12, "tier-2 market");
  else if (country) add(6, "other market");

  if (/never/i.test(m.experience || "")) add(8, "beginner");
  else if (m.experience) add(10, "has chess experience");

  if (/1-to-1|one/i.test(m.class_format || "")) add(10, "wants 1-to-1");
  else if (/group/i.test(m.class_format || "")) add(8, "wants group class");
  else if (m.class_format) add(3, "format undecided");

  if (/offline/i.test(m.mode || "") && country !== "india") add(-10, "offline requested outside India (cannot serve)");

  if (m.preferred_time && !/flexible/i.test(m.preferred_time)) add(8, "gave a specific time slot");
  else if (m.preferred_time) add(5, "flexible on time");

  add(10, "valid WhatsApp/phone");
  if (m.email) add(5, "email given");
  if (m.city) add(3, "city given");
  if (m.child_name) add(5, "child named");

  const score = Math.max(0, Math.min(100, s));
  const tier = score >= 75 ? "HOT" : score >= 50 ? "WARM" : "COLD";
  return { score, tier, reasons };
}
