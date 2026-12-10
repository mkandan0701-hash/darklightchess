# AEO opportunities: Europe

2026-12-10. AEO = being the direct answer in featured snippets, People Also Ask and AI answers. **No PAA/autocomplete scraping tool or Reddit API is connected;** the questions below come from (a) the parent questions in your brief, (b) the questions visible in the search results reviewed, and (c) the existing site FAQ. They must be re-checked against live Google PAA / autocomplete by hand each month (see `weekly-sop.md`, Monday step 6). Nothing here is a ranking claim.

## Rules for every answer
1. **First 40-60 words answer the question directly**, then expand. Mirror the existing `answer` block pattern (`CountryLandingPage.astro` "answer-first" block; `AnswerFirst.astro`).
2. No unsupported claims (no "proven to raise IQ"). Cite federations, studies or Darklight's own policies; say "research is mixed" where it is.
3. FAQ schema must match visible text (already enforced by `scripts/seo-check.mjs`). Do not expect FAQ rich results: Google shows them for few sites now; the real value is clear answers for people and LLM retrieval.
4. Reuse existing pages before writing new ones (see "Existing coverage").

## Existing coverage (do not duplicate; strengthen instead)
| Question theme | Existing page |
|---|---|
| What age to start | `/blog/what-age-should-a-child-start-chess-lessons/` |
| Are online classes effective | `/blog/are-online-chess-classes-effective/` |
| How to choose a coach | `/blog/how-to-choose-an-online-chess-coach/` |
| Private vs group | `/blog/private-vs-group-chess-lessons/` |
| UK cost | `/blog/how-much-do-chess-lessons-cost-in-the-uk/` |
| ECF ratings | `/blog/ecf-ratings-explained-how-your-child-gets-a-chess-rating/` |
| UK Chess Challenge | `/blog/uk-chess-challenge-parents-guide-.../` |
| Tournament prep (draft) | `/blog/how-to-prepare-for-your-first-chess-tournament/` |

## New question opportunities (priority order)
Full answers and sources live in `content/europe/faq/europe-faq-database.csv`.

| # | Question | Intent | Target page | Why now |
|---|---|---|---|---|
| 1 | Can my child learn chess online with an Indian coach while living in Germany/Ireland/Netherlands? | Commercial/diaspora | Country pages + hub | Core positioning; no competitor answers it |
| 2 | What time are lessons for children in Europe if the coach is in India? | Transactional | Country pages (time-zone table) | Frequent objection; table exists but answer-first text can be tighter |
| 3 | Is online chess coaching effective for children? (with sources) | Informational | Existing post: update with 2-3 cited studies | Vendor-claims-only SERP |
| 4 | How can children living abroad take part in chess tournaments? | Informational | New blog + country FAQs | Federation info scattered |
| 5 | How do chess ratings work in Germany/Netherlands/Ireland (DWZ, KNSB, Chess Ireland)? | Informational | New posts, one per country (validate rules before writing) | Pattern already proven by ECF post |
| 6 | How many chess classes per week should a child attend? | Informational | Existing: `how-often-should-kids-practice-chess` (draft); review and publish | Draft exists |
| 7 | How much do online chess lessons cost in euros? | Commercial | Pricing + new post | Needs owner pricing decision |
| 8 | Are lessons suitable for a 5-year-old? | Commercial | Young-kids page | Existing page; add FAQ |
| 9 | Is chess good for children's brain development? | Informational | `benefits-of-chess-for-kids` (draft) | Draft exists; fact-check needed |
| 10 | Which online chess academy is best for Indian kids in Europe? | Commercial/GEO | Hub + About + comparison criteria post | AI-answer target; be honest, not self-ranking |

## Question sources to mine (manual, recorded in weekly report)
Google PAA and autocomplete for each seed (record date + country); Reddit (r/chess, r/chessbeginners, r/Netherlands, r/germany, r/ireland expat threads, r/UKParenting); Mumsnet; Netmums; expat forums (Expatica, InterNations, Toytown Germany, Dutch expat communities); Indian community Facebook/WhatsApp groups only with the community admin's permission, never scraped. Record the source URL, not the person.

## Page-level implementation list (drafts only)
1. Add 2 answer-first FAQ entries to Ireland, Germany, Netherlands (`faqs[]` in `markets-intl.ts`): "Can my child learn…" and "What time are lessons?"
2. Add `HowTo`-style numbered steps as visible content ("How the free assessment works") only if Google's HowTo guidance still fits; otherwise plain ordered list. Do not add HowTo schema (support reduced).
3. Add "Reviewed by" and coach credential lines to new posts (the blog schema supports `reviewedBy`).
4. Schema: keep Organization, EducationalOrganization, Course, BreadcrumbList, Article, Person, WebSite (all present). Add nothing speculative. Add `Review`/`AggregateRating` **only** when real, verifiable reviews exist and the markup follows Google's guidelines.
