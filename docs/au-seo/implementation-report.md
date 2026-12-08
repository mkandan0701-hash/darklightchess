# Australia SEO: implementation report (2026-12-08)

Branch: `seo-australia`. Each phase was verified with `npm test` (Astro build plus `scripts/seo-check.mjs`).

## 1. Existing SEO issues found

**Australia-specific**
- An Australia page existed but was deliberately switched off: `published: false`, noindex, kept out of the sitemap, hreflang and footer.
- Its content was thin: 1 FAQ, no direct answer, no sections, no related posts, no "last updated" date.
- Australia was missing from:
  - `EducationalOrganization.areaServed`
  - `llms.txt` and `llms-full.txt`
  - the `/class-timings/` table
  - the pricing table (no AUD)
  - the FAQ country answer
  - the enquiry form's time-zone suggestions

**Enquiry form**
- An Australian mobile typed locally (`0412 345 678`) was converted to `+412345678`, an invalid number that the CRM relay rejects. Only the US, Canada and India were handled.
- No city or preferred-timing fields. The CRM received hard-coded placeholder availability.
- "Thank you" was shown even if the enquiry failed to send. The GA4 `generate_lead` event also fired for failed sends.

**Site-wide**
- Country pages said "age 5+" for beginners, but the site-wide policy is 4+.
- The `/faq/` and `/pricing/` fee answers ignored the confirmed US$15/CA$15 prices.
- There was no Bing Webmaster verification support.

**SEO agent**
- Keyword volume lookups were hard-wired to the US (location 2840) for every market.
- Australia had the lowest priority weight.
- The day schedule didn't match the Monday–Saturday plan.
- `weekly-workflow.md` and the dashboard page were referenced but missing.
- There were no n8n workflows despite the commit message.

**Not fixed, for the owner**
- All images are JPG/PNG, about 6.6 MB, with no WebP.
- A testimonial mentions "Coach Vinoth", who isn't on the coach roster.
- "FIDE-rated coaches" appears on the site, but no ratings are shown on `/coaches/`.
- Testimonials have only first names and no dates.
- Google Maps and Google Fonts load before consent.

## 2. Fixes completed

| Area | Change | Files |
|---|---|---|
| AU page | Rewritten and published. New title and meta, H1, 40–60-word answer, quick facts, sections (how it works, ages and levels, state-by-state with links to state chess bodies, coaches), ACF and junior-pathway context, 8 FAQs, indicative AUD fee, related posts, `lastUpdated` | `src/data/markets.ts` |
| Pricing | AUD indicative conversion (A$17 ≈ INR 1,000; **re-check the exchange rate**); Australia row; fee FAQ includes US$/CA$ | `src/data/pricing.ts`, `src/pages/pricing.astro`, `src/pages/faq.astro` |
| Consistency | "age 5+" → "age 4+" on all country pages | `src/components/CountryLandingPage.astro` |
| FAQ | Australia added to the countries answer; Australia time-difference Q&A; ACF mentioned in the ratings answer; AU page linked | `src/pages/faq.astro` |
| Time zones | AEST/AEDT, Queensland, ACST/ACDT and AWST rows | `src/pages/class-timings.astro` |
| Form | Optional City, Preferred Class Time and Preferred Days fields (sent to the CRM in the lead notes; matching still uses "Flexible" so welcome messages keep firing); AU and NZ time-zone suggestions; dial-code phone normalisation for 16 countries; honest failure message that keeps the form filled; `generate_lead` fires only on real delivery and includes `lead_city` | `EnquiryForm.astro`, `public/assets/js/main.js`, `public/assets/css/style.css` |
| Privacy | "Visitors from Australia" section (APPs, overseas processing in India and the US, OAIC); optional city and timing fields listed | `src/pages/privacy-policy.astro` |
| Verification | Optional Bing `msvalidate.01` meta tag via `PUBLIC_BING_VERIFICATION` | `src/components/Seo.astro` |
| Internal links | AU page linked from the young-kids, tournament and FAQ pages. The footer and hub list it automatically. | `src/pages/*.astro` |
| SEO agent | Per-market keyword location codes (AU 2036); AU weight 3; more AU cities; GSC country filter; Australia section in the weekly report and dashboard data; schedule matches Monday–Saturday; AU competitors added to the crawl | `seo-agent/config.json`, `src/keywords.mjs`, `src/lib/integrations.mjs`, `src/metrics.mjs`, `cli.mjs` |
| Dashboard | Static page with an All/Australia toggle: KPI tiles, week-by-week table, top pages and top queries | `seo-agent/dashboard/index.html` |

## 3. New pages

- **Published:** `/online-chess-classes-australia/`. The sitemap went from 53 to 54 URLs; nothing else changed.
- **Drafts** (`draft: true`, not built): `online-chess-coaching-for-kids-in-australia-parents-guide`, `acf-chess-ratings-explained-for-parents`, `junior-chess-tournaments-in-australia-parents-guide`, `how-much-do-chess-lessons-cost-in-australia`.
- **Not created:** city pages, to avoid doorway pages. Also not created: new posts for "is online coaching effective", "choosing a coach", "classes per week" and "what beginners learn first", because live posts or drafts already cover them.

## 4. Keyword mapping

See `keywords-australia.csv` (33 keywords, with intent, funnel stage and target URL) and the AU rows in `docs/keyword-map.csv`. Volumes are `unavailable` until a Keyword Planner export for Australia is added.

## 5. Schema changes

- `EducationalOrganization.areaServed` now includes Australia (site-wide).
- AU page: Course with CourseInstance (online), FAQPage (8 questions, matching the visible text; checked by `seo-check.mjs`), BreadcrumbList, and hreflang `en-AU` in the cluster on all published country pages.
- No Review or AggregateRating markup was added, because there are no verifiable reviews. Rich results are not promised.

## 6. AEO improvements

- Answer-first block on the AU page. FAQ answers are direct.
- Seven brief questions are mapped to existing or new content (see the keyword CSV `aeo` rows).
- Drafts open with a "Short answer" paragraph, use question-based H2s and end with an FAQ block.

## 7. GEO improvements

- Australia facts are consistent across the AU page, `/faq/`, `/pricing/`, `/class-timings/`, `llms.txt`, `llms-full.txt` and the Organization schema.
- The site says explicitly that there is **no Australian branch or local coach**.
- Citations to official bodies: ACF, NSWCA, NSWJCL, Chess Victoria, CAQ, ACTJCL, SACA and OAIC.

## 8. Content calendar

See `content-calendar-90d.md`. It covers 13 weeks at the requested cadence, but uses the 27 existing drafts first. The bold items are the minimum worth doing if review time is short.

## 9. Analytics setup

See `tracking-dashboard.md`. The code is ready. The owner needs to finish Vercel env vars, Search Console, Bing, GA4 key events, the agent credentials and CRM enrolment counts.

## 10. Remaining manual tasks (owner)

1. **Review and merge this branch**, then deploy.
2. **Check the A$17 conversion** against today's rate, or set a fixed AUD price, as was done for US$15/CA$15.
3. **Request indexing** of the AU page in Search Console; add Bing.
4. **Collect 2–3 real Australian parent testimonials**, with written permission (first name and city or state). Add them to `markets.ts` `proof.items`.
5. ~~Confirm the CRM accepts "Sun"~~ Resolved: the CRM coach matcher needs "Flexible" or an exact slot, so the form keeps sending Mon–Sat + "Flexible" for matching and puts city, preferred days and time in the lead notes.
6. **Coach review** of the 4 AU drafts. Set `reviewedBy`, then `draft: false`.
7. **Fix or confirm the flagged items:** the "Coach Vinoth" testimonial, the "FIDE-rated coaches" claim, and the Chess Association of Western Australia website.
8. **GA4:** mark the key events and register custom dimensions. In the CRM, track paid enrolments by source.
9. **Optional, separate PR:** WebP conversion of `public/assets/images`.

## 11. Weekly maintenance

Follow `seo-agent/weekly-workflow.md`, Monday to Saturday. It takes about 15–30 minutes of human time a day, and the agent produces drafts only.

## 12. 90-day roadmap

| Weeks | Focus | Measure of success |
|---|---|---|
| 1–2 | Deploy; set up indexing, Bing and GA4 key events; publish the AU guide and ACF draft after review | AU page indexed; first AU impressions in Search Console |
| 3–6 | Publish the cost guide and tournament guide; first AU testimonials; fixed AUD price decision; contact 2–3 state bodies | AU impressions growing week on week; first AU enquiry tracked |
| 7–10 | Term 1 push: refresh the AU page from Search Console queries; beginners' complete guide; Sydney and Melbourne junior-chess guides, only with real local detail | AU clicks; enquiry conversion rate on the AU page |
| 11–13 | Prune or merge weak posts; review the calendar; decide on city pages from real demand and evidence | Paid enrolments from AU organic (CRM) |

No ranking or traffic forecast is given: there is no baseline data for Australia yet.
