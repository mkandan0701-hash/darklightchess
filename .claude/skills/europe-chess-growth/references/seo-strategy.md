# SEO strategy: Europe

**Positioning.** Online, English-language, live chess coaching for children, with coaches in India, timed to European school days. Core audience: Indian-origin and expat parents. Trust anchors: named coaches with verifiable credentials, free assessment, community partnerships (Erlangen Tamil Sangam), consented testimonials.

**Architecture.** Existing flat country URLs (`/online-chess-classes-<country>/`) live in `src/data/markets-intl.ts` (+ `markets.ts` for UK) and render through `CountryLandingPage.astro`. Europe hub: `/online-chess-classes-europe/`. Blog in `src/content/blog/` (collection schema in `src/content.config.ts`). hreflang cluster is automatic for markets with `hreflang` set.

**A country page earns its place only if it has**: a specific answer-first block; time-zone table with DST note; local chess context (federation, rating system, junior events, sourced); local cost context (indicative, labelled); unique FAQs; consented proof; coaches. Otherwise strengthen the hub. Never clone pages by swapping the country name.

**On-page checklist.** Title ≤60 chars with primary keyword + brand; description ≤155 with CTA; one H1; H2s as parent questions; descriptive internal links (country pages ↔ hub ↔ relevant posts ↔ pricing/enrol); alt text on all images; canonical absolute with trailing slash; no keyword stuffing (primary keyword once in H1, once or twice in body naturally).

**Prioritisation.** Score = intent, relevance, opportunity, conversion, geography (see keyword-research.md). When GSC exists, add: impressions with position 8-30 get first attention (page-two lifts are the cheapest wins).

**Do not.** Translate pages into languages Darklight doesn't teach in; target countries with no demand evidence; add schema that is not supported by visible content; buy links.

**Checks every change.** `npm test`; view at 375px width; confirm sitemap entry and noindex state; confirm hreflang; confirm no duplicate with existing post (`seo-agent/data/keywords.csv`, blog primaryKeyword).
