# Keyword research rules

Sources, in order of trust: (1) Search Console queries (measured); (2) Keyword Planner / DataForSEO volumes (measured, per location code in `seo-agent/config.json`); (3) autocomplete/PAA (qualitative demand signal); (4) seed templates (hypotheses).

Never invent volume or difficulty; write `unavailable`. `build-keyword-db.mjs` attaches real metrics from `seo-agent/data/keywords.csv` automatically when present.

Scoring (1-100): intent 25 (transactional 25 / commercial 21 / informational 10), relevance 25, ranking opportunity 20 (qualitative until volume + difficulty exist; niche diaspora and city terms score higher but are unvalidated), conversion 20, geography 10. It is a triage tool, not a forecast. When real data arrives, replace the opportunity component with measured difficulty and impressions.

Local-language keywords (German, Dutch, French, Italian, Spanish, Swedish, Norwegian, Danish, Finnish) are CANDIDATES: validate with a native speaker and keyword tool, and only act where lessons in that language would be offered. Lessons are English-only today.

Avoid repeating work: before researching, read `seo-agent/data/keywords.csv`, `research/europe/keyword-master-database.csv`, last week's report. New research must add rows or update metrics, not regenerate.

Cannibalisation: one primary keyword per page; check existing blog `primaryKeyword` values first (the agent's `pickNew` dedupes with a Jaccard test).
