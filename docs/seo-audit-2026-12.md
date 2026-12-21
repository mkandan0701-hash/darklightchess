# SEO Audit — December 2026 refresh

**Date:** 2026-12-21 · **Branch:** `seo-europe` (uncommitted) · **Scope:** gap audit on top of `docs/seo-audit.md` (Sept) and `docs/seo-report-2026-10.md` (Oct).

Legend: ✅ verified locally against `npm test` build · 🟡 needs deploy or external tool · ⛔ owner action.

## Baseline (✅)
- Astro 7 static site, Vercel. 58 HTML pages built, 57 indexable, 57 sitemap URLs.
- `scripts/seo-check.mjs`: **0 errors, 8 warnings**. It checks titles, descriptions, canonicals, single H1, image attributes, JSON-LD, links, hreflang reciprocity and sitemap vs noindex.
- Keywords/volumes/rankings: **no real data connected** (GSC, GA4, Ahrefs are not wired). `docs/keyword-map.csv` leaves volume columns empty on purpose.

## Critical
| # | Finding | Status |
|---|---|---|
| C1 | **37 of 51 blog posts are `draft: true`.** Only 14 are live, so most of the topical authority built so far is not indexable. Publishing needs a coach review (`reviewedBy`). | ⛔ owner/coach review |
| C2 | No search or analytics data connected (GSC, Bing, GA4 inactive until `PUBLIC_GA4_ID`). Nothing can be measured. | ⛔ access |
| C3 | CRM webhook secret is public in `public/assets/js/main.js` and git history. | ⛔ rotate; proxy recommended |

## High priority
| # | Finding | Status |
|---|---|---|
| H1 | Switzerland had no page (only a paragraph on the Europe hub). **Added** `/online-chess-classes-switzerland/` (en-CH hreflang, CET table, Swiss federation context). | ✅ built; 🟡 index after deploy |
| H2 | Unverified facts on site: "Coach Vinoth" testimonial (not on coach list), "80+ Clients", 500+ vs 70+ students wording (`src/data/markets.ts`, `about.astro`, `achievements.astro`). | ⛔ owner to confirm |
| H3 | http→apex→www takes 2 redirect hops; trailing-slash 308s unconfirmed. | 🟡 Vercel domain setting |
| H4 | Real mobile layout and Core Web Vitals not measured (no field data). | 🟡 PageSpeed/CrUX after deploy |
| H5 | No real, permissioned international testimonials; `proof.items` is empty on Europe pages. | ⛔ collect with permission |

## Medium priority
| # | Finding | Status |
|---|---|---|
| M1 | 8 length warnings: descriptions of 166–176 chars on `/`, beginners, young-kids, one-to-one, hub, tournament; titles 71–74 chars on beginners and tournament. Google may truncate. | ✅ identified, left as is (rewrite when GSC shows CTR) |
| M2 | Gallery JPEGs 150–350 KB (largest `gallery-a2.jpg`, 352 KB). They are lazy-loaded, so LCP impact is low. WebP conversion needs an image tool not in the project. | documented |
| M3 | Content gaps: learning roadmap and calculation. **Two drafts added** (see calendar). Still missing: endgames, "how to choose a chess academy" (general, non-Coimbatore), club-vs-online. | ✅ drafts |
| M4 | `gallery-new2.jpg` missing (commented out in `index.astro`). | ⛔ re-upload |
| M5 | Draft posts link to each other. Publish dependencies first or links 404 (see calendar). | documented |

## Already good (don't redo)
Self-canonical + hreflang cluster, noindex/sitemap single source (`src/lib/seo.ts`), Organization/LocalBusiness/Course/Person/Article/FAQ/Breadcrumb/WebSite schema, robots.txt with search and AI crawlers allowed, `llms.txt`, consent-aware GA4 with `generate_lead` and `whatsapp_click` events, demo form with parent/child name, age, experience, country, time zone, WhatsApp, email, consent, honeypot.

## Long-term opportunities
1. Review and publish drafts in calendar order (C1).
2. Connect GSC + GA4 + Bing, then run the weekly report (`reports/weekly-report-template.md`).
3. Earn links ethically (`docs/backlink-strategy-global.md`).
4. Real parent testimonials and reviews with permission; Google Business Profile for Coimbatore.
5. Optional: server-side form proxy, which also fixes C3.

## Not done / not claimed
No rankings, traffic, volume or AI-citation results are claimed. Schema validity is checked structurally by `seo-check`; Google's Rich Results Test must be run after deploy (🟡).
