# Country landing page recommendations

2026-12-10. Principle: **a page earns its place only if it contains genuinely country-specific value** (time zones, local chess ecosystem, local cost context, local proof). Swapping the country name is a doorway page and will not be built. URLs follow the existing flat pattern (`/online-chess-classes-<country>/`), not `/europe/...`, to avoid redirects and risk.

## Existing pages: improvements (draft level)
| Page | Current | Improve | Needs from owner |
|---|---|---|---|
| Germany | answer, quickFacts, Tamil Sangam partnership, FAQs | Typical-slot examples, federation context (DSB/regional), 2 diaspora FAQs, proof section when consented | Testimonials (written permission); confirm partnership wording |
| Ireland | answer, quickFacts, FAQs | Explain Chess Ireland junior pathway (verify), Irish school calendar fit, diaspora FAQ | Same |
| Netherlands | answer, quickFacts, FAQs | KNSB junior context (verify), city anchors honestly framed as online, school-holiday fit | Same |
| UK | most complete; ECF content | Europe↔India timing FAQ, diaspora section | Confirm |
| Europe hub | short Switzerland/Belgium/Norway notes | Fix lead-country tagging (`countryName`); add hreflang decision; link to each country page above the fold | Approval (touches production lead data) |

## New pages: decision table
| Page | Build now? | Evidence | Unique value that must exist | Trigger to build |
|---|---|---|---|---|
| `/online-chess-classes-switzerland/` | **Not yet** | Small diaspora, no visible English competitor, hub covers it | Swiss time zone/DST table, Swiss Chess Federation junior context, Zurich/Geneva/Basel international school context, CHF pricing | GSC shows Switzerland impressions, or the owner has Swiss leads |
| `/online-chess-classes-france/` | **Not yet** | Unresearched competitors; French-language search likely dominant; lessons only in English | English-language expat angle, FFE junior context | Same triggers; consider whether a French-language page is appropriate (would need French-speaking coaching) |
| Belgium, Norway, Sweden, Italy, Spain, Austria, Denmark, Finland | **No** | Not researched | | Keep in hub; revisit via GSC country report |

## Structure for any new page (reuse `CountryLandingPage.astro`)
1. Answer-first (40-60 words). 2. Quick facts. 3. Why online English-language coaching suits families here (specific). 4. Time-zone table + DST note (component exists). 5. Chess context: federation, rating system, junior events (sourced). 6. How a lesson works / courses. 7. Coaches (link to coach pages; credentials verifiable). 8. Proof: only consented testimonials. 9. Pricing in local currency (owner-confirmed; label indicative). 10. 6-8 FAQs, matched to visible text. 11. Free assessment CTA + form. Implemented as a new `Market` entry in `src/data/markets-intl.ts` (`published: false` until approved) plus an 8-line `src/pages/online-chess-classes-<slug>.astro` wrapper, mirroring existing pages.

## Why not `/europe/chess-classes-<country>/`
Existing country pages already rank-signal at flat URLs and are in the hreflang cluster and sitemap. Moving them needs 301 redirects and re-consolidation of signals with no upside. Decision confirmed with the owner.
