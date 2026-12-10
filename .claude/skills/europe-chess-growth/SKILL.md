---
name: europe-chess-growth
description: Run Darklight Chess Academy's Europe SEO, AEO and GEO growth programme for Indian-origin and expat families (UK, Ireland, Germany, Netherlands, Switzerland, France and Tier 2 countries). Use for Europe keyword research, country market research, competitor analysis, on-page/AEO/GEO optimisation drafts, content planning, the weekly Europe report, or the full Monday-Saturday weekly cycle. Invoke as /europe-chess-growth <mode>.
---

# /europe-chess-growth

Orchestrates the Europe organic-growth programme **on top of the existing `seo-agent/`** (do not rebuild what it does). The long-term goal is a predictable organic channel for qualified parent enquiries; the "10 per day" figure is a target, never a forecast.

## Invocation
`/europe-chess-growth <mode> [country]` where mode is one of:

| Mode | What it does | Main commands / outputs |
|---|---|---|
| `initial-audit` | Technical and conversion audit | `npm test`; `node seo-agent/cli.mjs technical`; writes `reports/europe/initial-seo-audit.md` |
| `country-research` | Demographics, demand, competitors per country | web research, outputs `research/europe/country-market-analysis.md` |
| `keyword-research` | Discover and score Europe keywords; never repeat past work | `node seo-agent/cli.mjs keywords`; `node .claude/skills/europe-chess-growth/scripts/build-keyword-db.mjs` |
| `competitor-analysis` | Competitor pages, pricing, structure, gaps | `node seo-agent/cli.mjs competitors`; `research/europe/competitor-analysis.md`, `keyword-gap-analysis.md` |
| `seo-optimization` | Draft on-page changes and one landing-page improvement | `node seo-agent/cli.mjs onpage`; drafts in `content/europe/landing-pages/` |
| `aeo-optimization` | FAQ discovery, answer-first drafts | `node seo-agent/cli.mjs faq-social`; `content/europe/faq/`, `research/europe/aeo-opportunities.md` |
| `geo-optimization` | Entity consistency, GEO query log, llms.txt proposal | `node seo-agent/cli.mjs aeo-geo`; `research/europe/geo-strategy.md`; log in `reports/europe/monthly/` |
| `content-planning` | Next 30-day calendar and briefs | templates/content-brief.md; `content/europe/30-day-content-calendar.md`; blog drafts via `node seo-agent/cli.mjs content` |
| `weekly-report` | Europe weekly report with comparisons | `node seo-agent/cli.mjs report` then `node .claude/skills/europe-chess-growth/scripts/europe-weekly-report.mjs` |
| `full-weekly-cycle` | The whole Monday-Saturday routine in `references/weekly-sop.md` | all of the above, day by day |

With no mode, ask which one. With `full-weekly-cycle`, run the day matching today's weekday (Mon-Sat; on Sunday run Saturday's report), or the whole week in order if the user says "catch up".

## Before any mode
1. Read `references/weekly-sop.md` and the reference for the mode (`seo-strategy.md`, `aeo-strategy.md`, `geo-strategy.md`, `keyword-research.md`, `content-guidelines.md`).
2. **Read history first**: latest files in `reports/europe/weekly/`, `seo-agent/data/state.json` (modules already run this ISO week) and `seo-agent/data/keywords.csv`. Skip work already done this week; build on prior results rather than repeating research. Explain what was skipped.
3. `node seo-agent/cli.mjs doctor` to see which integrations are connected. Missing integrations mean metrics are `unavailable`, not zero.

## Hard rules (non-negotiable)
- **Never invent** search volume, difficulty, rankings, traffic, demographics, backlinks, reviews, testimonials, credentials or prices. Missing = write `unavailable` and why.
- **Drafts only.** New or changed content is written `draft: true` (blog) or `published: false` (market). Never publish, merge, push to `main`, send outreach emails, or edit the lead form/API without explicit approval. `seo-agent/config.json` safety rules apply (branch prefix `seo-agent/`).
- Low-risk repetitive tasks may run unattended: research, reports, keyword scoring, technical checks, drafts.
- No doorway pages: a country page needs unique local value (see `references/seo-strategy.md`). No keyword stuffing, no fake or paid links, no fake reviews, no copying competitor text.
- Lessons are online and in English from India. Do not promise local venues, local-language lessons, or results.
- Privacy: don't put the owner's personal details in external requests; community-group content is never scraped.
- Label every number **measured** or **estimate**. Prefer measured; estimates need method and date.
- `npm test` must pass before and after any code or content change. Fix regressions before continuing.

## Reporting back
End each run with: completed work, pending work, blockers (e.g. missing credentials), decisions needed from the owner, and the files created. Keep it short.

## Files
`references/` strategy guides and the weekly SOP · `templates/` report and brief templates · `scripts/` deterministic helpers (`build-keyword-db.mjs`, `europe-weekly-report.mjs`) · outputs in `research/europe/`, `reports/europe/`, `content/europe/`.
