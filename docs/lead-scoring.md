# Lead scoring
Code: `src/lib/lead-score.mjs`, applied in `api/lead.js`; result is prefixed to CRM notes as `[HOT 93/100]`. Heuristic weights, **not learned from data**; recalibrate against real demo/enrolment outcomes.
Points: enrol +25 / demo +15; child age in core range +20 (adult +5); tier-1 country (US, UK, AU, CA) +15, tier-2 (IN, NL, DE, CH) +12, other +6; beginner +8 / experienced +10; 1-to-1 +10, group +8, undecided +3; offline outside India -10; specific time +8 (flexible +5); phone +10, email +5, city +3, child named +5. Cap 100.
Tiers: HOT >=75, WARM 50-74, COLD <50. Requests from old cached forms without structured data score COLD by default.
