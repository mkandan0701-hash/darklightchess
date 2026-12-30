# SEO Changelog

Newest first. **From 2026-12-29 the changelog continues in `seo/implementation/seo-changelog.md`.** Earlier work is documented in `docs/seo-audit.md` (Sept), `docs/seo-report-2026-10.md` (Oct) and `docs/au-seo/`, `docs/na-seo/`, `research/europe/`.

## 2026-12-24 — branch `seo-mobile-leadgen`
- **Audit:** `docs/audit-2026-12-mobile/` (mobile, 9 widths, Lighthouse lab, funnel, roadmap, keyword map without volumes: Semrush had no API units).
- **Mobile:** 44px tap targets for hamburger, footer and contact links (`style.css`).
- **Perf:** emoji font CSS non-blocking (`GlobalPresence.astro`); effect unproven in lab noise.
- **Leads:** form adds Class format + City; `api/lead.js` scores leads (HOT/WARM/COLD) and logs payload if CRM fails; `docs/lead-scoring.md`.
- **Verified:** `npm test` 0 errors; 0 horizontal overflow at 9 widths; lead handler tested with mock CRM.

## 2026-12-21 — branch `seo-europe` (uncommitted)
- **Added** `/online-chess-classes-switzerland/` (`src/data/markets-intl.ts`, `src/pages/online-chess-classes-switzerland.astro`): en-CH hreflang, CET/CEST table, Swiss Chess Federation context, 5 visible FAQs. Auto-included in sitemap, footer and hreflang cluster.
- **Updated** Europe hub country links, `public/llms.txt`, `seo-agent/config.json` (Switzerland now maps to its own page).
- **Added drafts** (`draft: true`, awaiting coach review): `beginner-to-intermediate-chess-learning-roadmap`, `how-to-improve-calculation-skills-in-chess`.
- **Docs:** `seo-audit-2026-12.md`, `content-calendar-90d-global.md`, `internal-linking-strategy.md`, `backlink-strategy-global.md`, `reports/weekly-report-template.md`, this changelog.
- **Verified:** `npm test` passes (0 errors, 8 pre-existing length warnings). Not verified: live indexing, rich results, CWV.
- **Unchanged on purpose:** existing URLs (no /usa/-style redirects), pricing facts, nav, existing uncommitted screen-time/German work.
