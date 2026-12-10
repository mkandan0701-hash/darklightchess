# Weekly SOP: Europe growth cycle

Time budget: Claude's work is mostly unattended drafting; the owner spends about 20 to 30 minutes on review per day. Week boundary: ISO week, Asia/Kolkata (same as `seo-agent`). Every module runs at most once per ISO week unless `--force`.

**Always first:** `node seo-agent/cli.mjs doctor`; read the latest `reports/europe/weekly/*.md` and `seo-agent/data/state.json`.

## Monday: Intelligence
1. Check keyword ranking opportunities: `node seo-agent/cli.mjs keywords` (GSC queries first when connected, then templates incl. Europe markets). Compare to last week's list; only new items.
2. Review Search Console performance by country (Ireland, Germany, Netherlands, Switzerland, France, UK).
3. Identify new keywords: queries with impressions but position >10 are page-two opportunities.
4. Find new competitor pages: `node seo-agent/cli.mjs competitors`; read the diff report.
5. Review country-wise traffic (GSC country filter, GA4 where consent allows).
6. Discover AEO questions: Google PAA/autocomplete for 5 seeds (rotate weekly), forums; append to `content/europe/faq/europe-faq-database.csv` with `question_source`.
7. Test selected GEO queries (3 per week from `research/europe/geo-strategy.md`); append to `reports/europe/monthly/geo-query-log.csv`.
8. Identify content gaps vs `keyword-gap-analysis.md`.
9. Generate the weekly content plan (use `templates/content-brief.md`).
10. Prioritise website improvements: top 3, each with effort, expected impact (qualitative), and approval needed.
Also `node seo-agent/cli.mjs technical` (build audit).

## Tuesday: Create and improve
- Draft one SEO article (draft: true) from the calendar. Fact-check list in the brief must be complete.
- Improve one landing page (draft change in `markets-intl.ts` on a branch or a diff in `content/europe/landing-pages/`). Never touch the live form.

## Wednesday: Create and link
- Draft the second article.
- Update FAQ content (`node seo-agent/cli.mjs faq-social`).
- Add internal links (descriptive anchors, no stuffing); verify no broken links with `npm test`.

## Thursday: Authority
- Research backlink and community opportunities (`research/europe/backlink-prospects.csv`): verify each organisation is active; find the contact page.
- Prepare personalised outreach drafts in `content/europe/outreach/`. Nothing is sent without approval.
- Find community partnership opportunities.

## Friday: AEO / GEO / technical
- Review AEO and GEO opportunities: `node seo-agent/cli.mjs aeo-geo`.
- Check technical SEO: `npm test`; sitemap contains new/removed pages; canonicals; hreflang cluster.
- Update structured data where appropriate (only supported types; validate with `scripts/seo-check.mjs`).

## Saturday: Measure and plan
1. `node seo-agent/cli.mjs report` (collects metrics for the week).
2. `node .claude/skills/europe-chess-growth/scripts/europe-weekly-report.mjs` creates `reports/europe/weekly/<week>.md`.
3. Owner or Claude adds CRM numbers (enquiries, qualified, demos, attended, enrolled by country).
4. Fill sections 14-17 (backlinks, AEO, GEO, competitors) and next week's priorities.
5. First Saturday of the month: write `reports/europe/monthly/<YYYY-MM>.md` (4-week trend, content shipped, links gained, decisions).

## Approval gates
| Action | Who approves |
|---|---|
| Flip a blog post `draft: false`; publish a market (`published: true`) | Owner |
| Any change to `EnquiryForm.astro`, `main.js`, `api/lead.js` | Owner, tested lead |
| Outreach sending, partnership claims, testimonials, pricing text | Owner |
| Reports, research, keyword scoring, drafts, `npm test` | Claude, unattended |

## Scheduling options
1. **Manual**: run `/europe-chess-growth full-weekly-cycle` each morning (the skill picks today's step).
2. **Cloud routine** with the `/schedule` skill: a weekly cron (for example Saturday 09:00 Asia/Kolkata) running `/europe-chess-growth weekly-report`, plus Monday for `keyword-research`. Needs credentials available to the routine.
3. **GitHub Actions cron** that runs `node seo-agent/cli.mjs <day>` and opens a PR on `seo-agent/<week>` (none exists today; `.github/workflows/` is empty). Secrets: `GOOGLE_SERVICE_ACCOUNT_JSON`, `GSC_SITE_URL`, `GA4_PROPERTY_ID`.
The agent's own safety block means scheduled runs only create drafts.
