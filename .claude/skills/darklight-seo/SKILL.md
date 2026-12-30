---
name: darklight-seo
description: Run Darklight Chess Academy's organic growth work across all markets (US, UK, AU, CA, India, NL, DE, CH) and Coimbatore offline (Saibaba Colony branch) — parent-problem research, keyword files, country-page and local improvements, AEO/GEO, the content calendar, lead attribution and the weekly report. Use for any Darklight SEO, AEO, GEO, local SEO, keyword, content-calendar or weekly-report task that is not Europe-only (for Europe detail use europe-chess-growth).
---

# /darklight-seo

This skill coordinates the existing tools; it does not replace them.
- **Europe detail:** delegate to the `europe-chess-growth` skill.
- **Weekly modules:** run the existing `seo-agent/cli.mjs`.
- **No new dependencies.**

## Read first
- `CLAUDE.md` (hard rules, sources of truth).
- `seo/README.md` (what already exists).
- The latest `seo/reports/weekly/*.md`.
- `seo/implementation/seo-changelog.md` (don't redo work).
- `node seo-agent/cli.mjs doctor`: integrations not connected mean metrics are `unavailable`, never zero.

## Modes
| Mode | Do | Output |
|---|---|---|
| `audit` | `npm test`; `node seo-agent/cli.mjs technical`; check the gap matrix | update `seo/reports/initial-seo-audit.md` §2–3 |
| `parent-research` | Web research on problems A–F; strip usernames, short quotes, tier each row (observed / repeated / hypothesis) | append to `seo/research/parent-voice-database.csv` (next V-id), update `parent-problems.md` |
| `keywords` | Add seeds to `seo/research/parent-problem-keywords.seed.csv`, then `npm run build && node scripts/build-seo-keywords.mjs` | `international-keywords.csv`, `coimbatore-keywords.csv` |
| `country-page <market>` | Improve one entry in `src/data/markets*.ts` from sourced evidence; bump `lastUpdated` | `npm test`; changelog entry |
| `local` | Work through `seo/strategy/local-seo-strategy.md` (Saibaba Colony only) | site changes + owner checklist |
| `aeo-geo` | `node seo-agent/cli.mjs aeo-geo`; check the entity fact sheet against `consts.ts`/`coaches.ts`/`llms*.txt`; monthly AI visibility log | `seo/strategy/aeo-geo-strategy.md` §4, §6 |
| `content <item#>` | Write the calendar item as `draft: true` in `src/content/blog/`, following the AEO template (aeo-geo §3) | draft only; a human publishes |
| `weekly-report` | `node seo-agent/cli.mjs report`; fill `seo/reports/weekly-performance-template.md` | `seo/reports/weekly/YYYY-Www.md` |
| `weekly` | Run today's day from `references/weekly-sop.md` | as per the SOP |

## Hard rules
- Never invent volumes, rankings, statistics, quotes, reviews, credentials, prices, hours or AI citations. Label every number M (measured), E (estimate with method) or `unavailable`.
- Keep URLs. No doorway, area or city pages without a real branch or unique local value.
- Coimbatore: only Saibaba Colony gets pages and schema. Sowripalayam stays as-is. No offline price.
- Content: drafts only. Don't publish, push, merge or send outreach without the owner's approval.
- Every change: `npm test` passes, and an entry goes in `seo/implementation/seo-changelog.md`.
