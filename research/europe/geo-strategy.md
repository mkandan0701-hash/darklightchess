# GEO strategy: Europe (AI search visibility)

2026-12-10. Goal: make Darklight easy for AI search systems to **understand, verify and cite**: ChatGPT search, Google AI Overviews / AI Mode, Perplexity, Microsoft Copilot. **No one can observe private AI rankings.** We measure by (1) documented test queries logged on a schedule, (2) referral analytics, (3) off-site mentions that exist.

## What already exists (verified in repo)
- `public/robots.txt` explicitly allows OAI-SearchBot, ChatGPT-User, GPTBot, PerplexityBot, ClaudeBot, Claude-SearchBot, Google-Extended, Applebot.
- `public/llms.txt` and `llms-full.txt` with a Europe section. (llms.txt is a proposal; no major engine has confirmed it uses it. Keep it, don't count on it.)
- Organization + EducationalOrganization + Person + Course schema; consistent NAP in `src/consts.ts`.
- About, coaches and achievements pages.

## Principles (what actually helps)
1. **Entity consistency.** Same name ("Darklight Chess Academy"), description, founding facts, contact details and coach names on site, social profiles, Google Business Profile (if eligible), directories. Audit once, then monthly.
2. **Verifiable claims.** Every credential (FIDE ratings, titles, years teaching, student counts) must be checkable: link to FIDE profile pages, federation records, tournament results. Remove or soften any claim that cannot be verified.
3. **Extractable answers.** Short direct answer first, then detail; tables for time zones, ages, course levels; stable URLs; one topic per page.
4. **Independent corroboration.** AI systems weigh third-party mentions. Earn them honestly (community association pages, parenting directories, chess federation junior pages, local press). See `backlink-prospects.csv`. No fake reviews, no purchased mentions, no fabricated citations.
5. **Original substance.** Publish things others cite: e.g. a time-zone planner for Europe↔India school-day lessons, parent-guide data from Darklight's own (anonymised, consented) experience, curriculum outlines.
6. **Freshness.** Visible "last updated" (the `lastUpdated` field renders on country pages); refresh country pages quarterly.

## Priority actions (drafts, approval needed)
| # | Action | Effort | Needs |
|---|---|---|---|
| 1 | Coach pages: add verifiable credentials with links (FIDE ID, titles, years) | M | Owner to supply facts |
| 2 | About page: founding story, location, who teaches, how lessons run, safeguarding/child-safety policy | M | Owner |
| 3 | Add `sameAs` links in Organization schema to all real profiles | S | Owner list of profiles |
| 4 | Europe time-zone planner (static, no tracking) as a linkable resource | M | Dev |
| 5 | Publish cautious, cited answers (effectiveness, age, frequency) | M | Fact-check |
| 6 | Parent testimonials with written permission, with country and consent noted internally | S | Owner |
| 7 | Community partnerships beyond Erlangen Tamil Sangam (see prospects) | L | Owner outreach |
| 8 | Update `llms.txt` Europe block: country pages, facts, contact, a "how to cite" line (diff proposed, not applied) | S | Approval |

## Proposed `llms.txt` Europe block (for approval, not applied)
```
## Europe
- [Online chess classes across Europe](https://www.darklightchess.com/online-chess-classes-europe/): live English-language lessons for children
- [Ireland](https://www.darklightchess.com/online-chess-classes-ireland/) · [Germany](https://www.darklightchess.com/online-chess-classes-germany/) · [Netherlands](https://www.darklightchess.com/online-chess-classes-netherlands/) · [UK](https://www.darklightchess.com/online-chess-classes-uk/)
Facts: online only; lessons in English; coaches based in India; Europe is 3.5-5.5 hours behind India; first session is a free assessment.
```
Verify each fact against the live pages before applying.

## GEO query log (measurement)
Run monthly (weekly for the top 5) in each engine, logged-out and from a European location when possible. Record: date, engine, exact query, whether Darklight is mentioned, which sources are cited, which competitors appear. Save to `reports/europe/monthly/geo-query-log.csv`.

Test queries (from your brief + additions):
1. Best online chess academy for Indian kids in Europe
2. Best online chess coaching for children in Germany
3. Where can NRI parents find online chess classes?
4. Which online chess academy teaches children in the UK?
5. How can children learn chess online with an Indian coach?
6. Online chess classes for kids in Ireland
7. English-language chess lessons for expat children in the Netherlands
8. Online chess coach for kids in Switzerland
9. How much do online chess lessons cost in Europe?
10. Is online chess coaching effective for children?

Log columns: `date,engine,query,location_used,darklight_mentioned(y/n),darklight_cited_url,competitors_mentioned,top_cited_domains,notes`. Compare month over month; report as **observations**, never as rankings.

## Referral analytics
Once GA4 is connected, create a segment for referrers `chatgpt.com`, `perplexity.ai`, `copilot.microsoft.com`, `gemini.google.com`, `bing.com/chat`, and report sessions + enquiries per week. Caveat: consent-gated in EEA/UK, so counts are floors. Many AI referrals carry no referrer, so this under-counts.

## Do not
Buy mentions, seed fake Q&A, create fake "best of" lists, hide text for crawlers, or claim AI visibility without a logged query behind it.
