# International SEO strategy (8 target markets)

Updated 2026-12-31. Evidence: `seo/research/parent-problems.md`, `competitor-analysis.md`, `international-keywords.csv`. Earlier per-market work stays authoritative for its detail: `docs/na-seo/` (US/CA), `docs/au-seo/` (AU), `research/europe/` (UK/DE/NL/CH), `research/global/`.

## 1. Architecture decision: keep the existing URLs
The brief suggested `/usa/online-chess-classes-for-kids/` and similar. The site already has one indexable page per market at `/online-chess-classes-{country}/`, each with a self-canonical, the `en-XX` hreflang cluster, an `x-default` hub (`/online-chess-classes/`) and sitemap `lastmod`. All of this is generated from `src/data/markets*.ts` and `src/lib/seo.ts`, and checked by `scripts/seo-check.mjs`.

**Decision:** no new folders and no redirects. Moving 8 indexed URLs to gain a folder structure carries ranking risk and no benefit at this site size. New markets are added as entries in `markets*.ts`, created with `published: false` until they carry unique local value.

| Element | Status | Where |
|---|---|---|
| hreflang (`en-US`, `en-GB`, `en-AU`, `en-CA`, `en-IN`, `en-DE`, `en-NL`, `en-CH` + `x-default`) | ✅ reciprocal, checked on every build | `src/lib/seo.ts`, `seo-check.mjs` |
| Canonicals | ✅ self-referencing | `Seo.astro` |
| Sitemap coverage + lastmod | ✅ (`lastUpdated` per market) | `astro.config.mjs` |
| Noindex for unfinished markets | ✅ `published: false` | `markets*.ts` |
| Localized title / H1 / answer block / quick facts | ✅ 8/8 (India added 2026-12-31) | `markets*.ts` |
| Country-specific parent-concern section | ✅ 8/8 (added 2026-12-31, sourced) | `markets*.ts` |
| Time-zone table | ✅ 7/8 (India not needed: IST) | template |
| Curated related posts | ✅ 8/8 (5 added 2026-12-31) | `relatedPosts` |
| Verified local testimonials | ⛔ UK 1, US 4, CA 2, IN 3 (one unverified); AU/DE/NL/CH none | owner: permissioned testimonials |
| Local price | US/CA confirmed; others indicative INR conversion | `src/data/pricing.ts` |

## 2. Market strategies

| Market | Positioning | Priority queries (cluster) | Content to build (calendar #) | Proof needed (owner) |
|---|---|---|---|---|
| **USA** | Live coaches from India, after-school ET–PT, $15/hr 1-to-1, US Chess path | quitting/interest (B), choosing a coach (C), first tournament (E), time-zone phrases | #2, #7, #22, #48 | Group price; more US testimonials with permission |
| **UK** | Structured live coaching beside a junior club; GMT/BST | club vs app vs coach (C), primary-age chess (B), ECF/UKCC (E) | #8 | GBP price confirmation (currently indicative £9); UK reviews |
| **Australia** | Home-based after-school lessons in every state time zone | after-school (F), cost (F), junior ACF events (E) | #20 | AUD price; AU testimonial |
| **Canada** | Transparent CA$15/hr; CFC path; cost-conscious families | cost (F), CFC ratings (E) | #16 | Group price; CA reviews |
| **India** | National online IST batches; Coimbatore offline; FIDE/AICF path; honest screen-time framing | phone use (A), FIDE rating (E), exams (F) | #14, #23 | Resolve the "Coach Vinoth" testimonial (unverified) |
| **Germany** | English lessons for expat and Tamil families; Probetraining = free assessment | Verein vs Trainer (C), Bildschirmzeit (A), DWZ (E) | #28 | DE testimonial |
| **Netherlands** | English lessons for expats; school-chess trend | expat kids (G), lessons in English (G) | #36 | Dutch-language query validation |
| **Switzerland** | English lessons outside Zurich's few EN courses; Wednesday afternoons | lessons in English (G), junior chess (E) | #40 | CHF price confirmation |

### Search-language notes
- UK and Ireland: say "lessons" and "coach".
- US and Canada: "classes" and "lessons".
- Australia: "coaching".
- Germany: English pages, plus German terms where parents search them (Schachunterricht, Bildschirmzeit, DWZ). Keep the page in English, because lessons are in English.
- Netherlands: Dutch terms are not yet researched (gap).
- Never put a translated page on a market without native-speaker review.

## 3. Rules that protect rankings
1. **No doorway pages.** A new country or city page needs at least three unique facts (time zone, federation or rating system, local options or parent concern, local proof). City pages are not planned; a city belongs on its country page.
2. **One page per intent.** Before writing, search `international-keywords.csv` for the keyword's `target_url`.
3. **Prices:** only `src/data/pricing.ts` values. Indicative conversions are labelled as such.
4. **Every statistic must be cited** with a link and date. Re-verify any number before it goes into a page.

## 4. Measurement
- GSC (once connected): performance filtered by country × page; track impressions and clicks per market page weekly.
- Leads: CRM notes now carry `[channel]` and country (from the phone code), so organic leads per market can be counted from the CRM even without GA4 consent.
- Report: `seo/reports/weekly-performance-template.md`.
