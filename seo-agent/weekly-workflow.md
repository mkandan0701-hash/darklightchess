# Weekly SEO workflow

The agent writes reports and **drafts only**. A human reviews and publishes. Nothing goes live automatically: agent-written posts are always `draft: true`, and the agent never pushes to `main`.

Run each day's command from the repo root. Each module runs once per ISO week; add `--force` to rerun it.

| Day | Command | What it does | Human follow-up (about 15–30 min) |
|---|---|---|---|
| Monday | `node seo-agent/cli.mjs monday` | Technical audit of `dist/` (build first with `npm run build`), plus PageSpeed if a key is set → `reports/technical-<week>.md` | Fix any high issues. In Search Console, check Pages (indexing), Core Web Vitals, and Performance filtered to Country = Australia. |
| Tuesday | `node seo-agent/cli.mjs tuesday` | Keyword ideas (per-market; Australian volumes use AU location code 2036 if DataForSEO is ever enabled) and competitor crawl, including AU competitors → `data/keywords.csv`, `reports/competitors-<week>.md` | Add worthwhile new queries to `docs/au-seo/keywords-australia.csv`. |
| Wednesday | `node seo-agent/cli.mjs wednesday` | Up to 2 blog drafts (or briefs, if no Claude API key) → `src/content/blog/*.md` with `draft: true` | Coach reviews the drafts; edit, fact-check and cite. Publish per `docs/au-seo/content-calendar-90d.md`. |
| Thursday | `node seo-agent/cli.mjs thursday` | FAQ question bank and social plan, plus on-page checks of one landing page → `reports/faq-update-*`, `reports/onpage-*` | Run `npm test` (validates schema and that FAQ schema matches visible text). Add one new real question to the AU page or `/faq/` if Search Console shows it. |
| Friday | `node seo-agent/cli.mjs friday` | Entity, directory and backlink-opportunity reports (GEO/AEO) → `reports/entity-*`, `reports/geo-opportunities-*` | Work one item from `docs/au-seo/authority-outreach-au.md` and log it. |
| Saturday | `node seo-agent/cli.mjs saturday` | Weekly report with an Australia section, and dashboard data → `reports/weekly-<week>.md`, `dashboard/data.js` | Open `seo-agent/dashboard/index.html`. Note leads and paid enrolments from the CRM. Pick one page to improve next week. |

`node seo-agent/cli.mjs doctor` lists which integrations are connected. `node seo-agent/cli.mjs publish-check` lists drafts a human has marked as reviewed.

## Integrations

| Integration | Cost | Env vars |
|---|---|---|
| Google Search Console | Free | `GOOGLE_SERVICE_ACCOUNT_JSON`, `GSC_SITE_URL` |
| GA4 Data API | Free | `GOOGLE_SERVICE_ACCOUNT_JSON`, `GA4_PROPERTY_ID` |
| PageSpeed Insights | Free | `PAGESPEED_API_KEY` |
| Claude API (drafts) | Paid; ask before enabling | `ANTHROPIC_API_KEY` |
| DataForSEO (keyword volume) | Paid; ask before enabling | `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` |
| Ahrefs/Semrush (backlinks) | Paid; not implemented | `AHREFS_API_TOKEN` |

## Automating the schedule (recommendation; not set up)

There is no n8n or other automation server in this project. The safest option, if you want hands-off runs:

- **GitHub Actions** with one weekly cron job per day. Each job builds the site, runs the day's command with secrets from GitHub Secrets, and **opens a pull request** on a branch such as `seo-agent/<week>` containing the changed reports and drafts. Review and merge it yourself.
- Don't give the workflow permission to push to `main` or to deploy.

Ask before this is added: it needs repository secrets and uses Actions minutes.
