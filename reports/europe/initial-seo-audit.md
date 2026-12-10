# Initial SEO audit: Europe readiness

Date: 2026-12-10 · Branch: `seo-europe` · Method: code review + `npm test` (build + `scripts/seo-check.mjs`) + inspection of `dist/`.
Label key: **[Measured]** = observed in code/build today. **[Unavailable]** = needs credentials that are not connected. **[Recommendation]** = judgment, not data.

## 0. Baseline (the "initial baseline" for later comparisons)
| Metric | Value | Status |
|---|---|---|
| Pages built / indexable / in sitemap | 56 / 55 / 55 | [Measured] |
| `npm test` | passes, 8 warnings (6 meta descriptions >160 chars, 2 titles >60 chars; all on non-Europe pages) | [Measured] |
| Published blog posts / drafts | 14 / 31 | [Measured] |
| Europe-market pages | Ireland, Germany, Netherlands, Europe hub (all published); UK | [Measured] |
| Images without `alt` / empty `alt` | 0 / 0 of 280 `<img>` tags | [Measured] |
| Organic clicks, impressions, position, CTR (Europe or total) | unavailable | [Unavailable] GSC not connected |
| Sessions, country traffic, conversions | unavailable | [Unavailable] `PUBLIC_GA4_ID` unset; no GA tag in built HTML |
| Core Web Vitals / PageSpeed | unavailable | [Unavailable] `PAGESPEED_API_KEY` unset |
| Backlinks, referring domains | unavailable | [Unavailable] no Ahrefs/Semrush |

## 1. What is already good (do not break)
- Static Astro site; canonical is absolute with trailing slash; robots/OG/Twitter handled in one component (`src/components/Seo.astro`).
- `sitemap-index.xml` + `sitemap-0.xml` generated; unpublished markets are excluded and `noindex`. `public/robots.txt` allows search and AI crawlers (Googlebot, Bingbot, OAI-SearchBot, GPTBot, PerplexityBot, ClaudeBot and others) and points to the sitemap.
- hreflang cluster is generated from `markets` (`src/lib/seo.ts`). Germany page carries `en`, `en-DE`, `en-NL`, `en-IE`, `en-GB`, plus other markets and `x-default`. All 55 indexable pages link to every country page (footer).
- Schema on Germany page: EducationalOrganization, Course/CourseInstance, FAQPage, BreadcrumbList, Person, WebSite. `seo-check.mjs` verifies FAQ schema text equals visible text.
- `llms.txt` / `llms-full.txt` exist with a Europe section.
- Consent Mode v2 defaults analytics to denied for EEA, UK, Switzerland: GDPR-friendly, but it means **EU analytics will under-count**. Treat GA4 EU numbers as a floor and lean on Search Console (not consent-gated) for EU visibility.
- Lead form already sends country (from landing page or phone dial code), timezone, UTMs and gclid to the CRM notes; honeypot and duplicate-submit guard exist.

## 2. Findings and recommendations
Severity: **H** high, **M** medium, **L** low. None of these were changed in this pass.

| # | Sev | Finding | Evidence | Recommendation |
|---|---|---|---|---|
| 1 | H | **Europe hub mis-tags leads as "Switzerland"** | `src/data/markets-intl.ts` Europe entry: `countryName: "Switzerland"` feeds the form's `data-country-iso` | Leave `countryName` empty or add a "Europe (select)" path so the form falls back to the phone dial-code. Needs approval; touches production lead data. |
| 2 | H | **No GA4, no Search Console connected**; Europe baseline cannot be measured | `PUBLIC_GA4_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `GSC_SITE_URL` unset (`node seo-agent/cli.mjs doctor`) | Connect GSC first (free, not consent-gated), then GA4. This is the single biggest blocker to the "10 enquiries/day" goal being measurable. |
| 3 | H | **Europe hub is outside the hreflang cluster** (`hreflang: ""`, 0 hreflang tags) | build output | Acceptable for a multi-country page; keep, but make sure it self-canonicals and is linked from each country page. |
| 4 | M | **No dedicated Switzerland or France page**, although Switzerland is Tier 1 and the Org schema `areaServed` lists it | no `online-chess-classes-switzerland/` or `-france/` | See `research/europe/` recommendations. Build only when there is something genuinely local to say; otherwise keep the hub. |
| 5 | M | **German / Dutch pages target `en-DE` / `en-NL` with English copy** | `hreflang` list above | This is correct for English-language lessons. Do not translate pages unless lessons are offered in that language. Local-language keywords stay research-only. |
| 6 | M | **No visible Country field** in the form (country inferred) | `EnquiryForm.astro` has only `data-country-iso` | Add an optional Country select defaulting to the page's country; improves country-wise conversion reporting. |
| 7 | M | **No Europe testimonials/proof** on Ireland/Germany/Netherlands pages (`proof` empty on most) | markets-intl.ts | Collect written parent permission, then add. Never fabricate. |
| 8 | M | **Prices for EUR/CHF/NOK are indicative conversions of INR** | `pricing.ts` | Confirm whether Europe will be billed in INR or local currency; state it on pages. |
| 9 | M | **No Europe-specific blog content**; only UK posts and generic ones | `src/content/blog/` | Draft plan in `content/europe/30-day-content-calendar.md`. |
| 10 | M | **Agent had no Europe market** | `seo-agent/config.json` | Fixed in this branch: Ireland, Germany, Netherlands, Switzerland, France added; 4 Europe competitors added; Europe keyword templates added. |
| 11 | L | 8 existing meta-length warnings on non-Europe pages | `npm test` output | Optional cleanup; not Europe-specific. |
| 12 | L | Weekly cycle is manual; no CI cron | `.github/workflows/` empty | See scheduling options in the skill's `weekly-sop.md`. |
| 13 | L | `seo-agent/tests/` is empty | directory listing | Add smoke tests when the agent is next changed. |

## 3. Items not auditable yet
Indexing status in Google (needs GSC), Core Web Vitals field data, real mobile rendering on devices, broken external links, backlink profile, AI-referral traffic. Each is marked [Unavailable] in the weekly report until connected.

## 4. Country-specific SEO readiness
| Country | Dedicated page | In hreflang | Local proof | Verdict |
|---|---|---|---|---|
| UK | yes | en-GB | partial | Ready; most mature |
| Germany | yes | en-DE | Tamil Sangam partnership (verify wording is current) | Ready; strongest unique angle |
| Netherlands | yes | en-NL | none | Ready; needs proof + local context |
| Ireland | yes | en-IE | none | Ready; needs proof |
| Switzerland | hub only | no | none | Gap |
| France | hub only | no | none | Gap |
| Tier 2 (SE, BE, NO, IT, ES, AT, DK, FI) | hub only | no | none | Research only |
