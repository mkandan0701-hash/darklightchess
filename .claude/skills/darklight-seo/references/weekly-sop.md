# Weekly SOP (all markets + Coimbatore)

About 30–60 minutes a day. Each day maps to an existing `seo-agent` module. Europe tasks follow the `europe-chess-growth` SOP.

| Day | Task | Command / file |
|---|---|---|
| **Mon** | GSC: queries, pages, countries; indexing and coverage errors; new Coimbatore and area queries | `node seo-agent/cli.mjs monday` (keywords + technical); note new keywords in the seed CSV |
| **Tue** | Ship one reviewed calendar article (publish only once `reviewedBy` is set); add 3 internal links to it | `seo/content/90-day-content-calendar.md`; `node seo-agent/cli.mjs publish-check` |
| **Wed** | Improve one country page or the Saibaba Colony page: answer block, one sourced section or FAQ; bump `lastUpdated` | `src/data/markets*.ts`; `npm test` |
| **Thu** | Second article; local work: GBP post, photo, review replies, one citation or outreach (owner) | `seo/strategy/local-seo-strategy.md` §2, §4 |
| **Fri** | Technical: `npm test`, PageSpeed mobile on 3 key pages, broken links, schema spot-check | `node seo-agent/cli.mjs friday` |
| **Sat** | Lead review: export the CRM week; count leads by `[channel]` tag and stage (demo, attended, enrolled) | CRM; template §4 |
| **Sun** | Write the weekly report; plan next week; monthly: AI visibility log | `seo/reports/weekly-performance-template.md` → `seo/reports/weekly/YYYY-Www.md` |

**Monthly:**
- Re-run `node scripts/build-seo-keywords.mjs`.
- Re-verify 5 voice-DB sources.
- Check that the entity fact sheet matches the site.
- Record GBP rating and review count.
