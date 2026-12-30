# Initial SEO audit: international, Coimbatore, AEO/GEO, funnel

**Date:** 2026-12-31 · **Branch:** `seo-intl-local` · **Builds on:** `docs/seo-audit.md` (Sept), `docs/seo-report-2026-10.md`, `docs/seo-audit-2026-12.md`, `docs/audit-2026-12-mobile/`.

Legend: ✅ verified on a local build · 🟡 needs deploy or an external tool · ⛔ owner action · **M** measured · **E** estimate.

## 1. What already existed (do not rebuild)
- **Stack:** Astro 7 static site on Vercel. `npm test` builds and runs `scripts/seo-check.mjs`, which checks titles, descriptions, canonicals, single H1, image attributes, JSON-LD (FAQ text must be visible), internal links and anchors, hreflang reciprocity, sitemap vs noindex, and robots.txt. **M:** 99 pages, 98 indexable, 0 errors, 20 length warnings (unchanged from baseline).
- **International:** 15 country pages plus the `/online-chess-classes/` hub, from `src/data/markets*.ts`. `en-XX` hreflang with `x-default`; per-market `lastUpdated` → sitemap `lastmod`; noindex for unpublished markets via `src/lib/seo.ts`.
- **Local:** `/chess-academy-coimbatore/` (LocalBusiness), `/chess-classes-coimbatore/`, `/chess-classes-for-kids-coimbatore/`, 8 Coimbatore blog posts. NAP single-sourced in `src/consts.ts`.
- **Schema:** Organization, WebSite, LocalBusiness, Course, Person (FIDE IDs), BlogPosting, FAQPage, BreadcrumbList.
- **GEO:** `llms.txt` and `llms-full.txt`; robots allows search and AI crawlers.
- **Analytics:** consent-gated GA4 with `generate_lead` and `whatsapp_click` events (inactive until `PUBLIC_GA4_ID` is set).
- **Leads:** one form (demo/enrol) → FormSubmit email + `/api/lead/` CRM relay, lead scoring (HOT/WARM/COLD), WhatsApp fallback.
- **Tooling:** `seo-agent/` CLI (keywords, competitors, technical, on-page, aeo-geo, report, dashboard) and the `europe-chess-growth` skill.
- **Content:** 53 posts, all published since 2026-12-26.

## 2. Findings and fixes in this pass
| # | Finding | Severity | Status |
|---|---|---|---|
| F1 | No page for the Saibaba Colony branch. Hub only, while "near Saibaba Colony" and weekend/evening intent had no target. | High | ✅ `/chess-classes-saibaba-colony/` added |
| F2 | The hub didn't answer parents' decision questions directly (age, what to check, progress, weekend, group vs 1-to-1). | High | ✅ 9 question-headed answers + FAQ schema |
| F3 | **The India page carried two UK FAQs** ("How much do online chess lessons cost in the UK?" in £; "What is an ECF rating?"). | High (wrong content, FAQ schema) | ✅ replaced with an INR price and FIDE-in-India answer |
| F4 | The India page had no answer-first block, quick facts or sections. | Medium | ✅ added |
| F5 | No country page addressed that country's parent concerns with evidence. | Medium | ✅ one sourced section × 8 |
| F6 | UK, IN, DE, NL, CH had no curated related posts (they fell back to the latest posts). | Medium | ✅ |
| F7 | Leads didn't record their channel, so organic and AI-assistant leads couldn't be counted (GA4 is consent-gated and inactive). | High | ✅ `source_channel` + `referrer_host` in CRM notes and email; GA4 `lead_channel` |
| F8 | No offline branch preference on the form. | Low | ✅ optional, shown only for Offline |
| F9 | `docs/local-seo-citations.md` listed `https://darklightchess.com`; the canonical is `www`. | Low (NAP) | ✅ fixed |
| F10 | Organization schema founders had no external identifiers. | Low (GEO) | ✅ FIDE profiles in `sameAs` |
| F11 | Darklight is missing from the CDCA registered-clubs list. | Medium (local authority) | ⛔ owner |
| F12 | Unverified facts on site: "Coach Vinoth" testimonial (India page, not on the coach list); 70 students vs 80 clients. | Medium (trust) | ⛔ owner (carried over from audit H2) |
| F13 | No search data connected (GSC, GA4, Bing); Semrush has no API units. | Critical (measurement) | ⛔ owner |
| F14 | The CRM webhook secret was public (audit C3). The relay now keeps it server-side; rotation is not confirmed. | High | ⛔ confirm rotation |

## 3. International landing-page gap matrix (after this pass)
Checked against brief §7. ✅ present · 🟡 partial · ⛔ needs owner.

| Requirement | US | UK | AU | CA | IN | DE | NL | CH |
|---|---|---|---|---|---|---|---|---|
| Localized headline + answer block | ✅ | ✅ | ✅ | ✅ | ✅ new | ✅ | ✅ | ✅ |
| Country parent concerns (sourced) | ✅ new | ✅ new | ✅ new | ✅ new | ✅ new | ✅ new | ✅ new | ✅ new |
| Class options + levels | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Verified coach credentials | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Methodology and progression | ✅ | 🟡 template | ✅ | ✅ | ✅ new | 🟡 template | 🟡 template | 🟡 template |
| Parent FAQs | 6 | 3 🟡 | 8 | 6 | 9 | 6 | 4 | 5 |
| Testimonials (verified, permissioned) | ✅ 4 | 🟡 1 | ⛔ 0 | ✅ 2 | 🟡 3 (1 unverified) | ⛔ 0 | ⛔ 0 | ⛔ 0 |
| Pricing | ✅ USD | 🟡 indicative | 🟡 indicative | ✅ CAD | ✅ INR | 🟡 indicative | 🟡 indicative | 🟡 indicative |
| Time-zone info | ✅ | ✅ | ✅ | ✅ | n/a (IST) | ✅ | ✅ | ✅ |
| Demo CTA + WhatsApp CTA | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| hreflang / canonical / sitemap | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

Next: UK and NL need more FAQs (from the voice DB). Testimonials and local prices are owner-dependent.

## 4. AEO and GEO gap summary
See `seo/strategy/aeo-geo-strategy.md` §1. Main remaining gaps:
- the GBP URL is not in `sameAs`;
- no external entity mentions beyond socials and one competitor list;
- AI visibility has never been measured (log template provided);
- the unresolved stats inconsistency would be repeated by AI assistants.

## 5. Lead funnel audit
**Path:** search → country/local page → form or WhatsApp → FormSubmit email + CRM (`/api/lead/`) → WhatsApp reply → assessment → enrolment.

| Stage | Tracked? | Gap | Fix |
|---|---|---|---|
| Visits by country/page | 🟡 GA4 inactive | No visitor counts | ⛔ set `PUBLIC_GA4_ID`; connect GSC |
| Channel (organic / AI / social) | ✅ new (form) | WhatsApp-only enquiries carry no channel | Ask "how did you find us?" on WhatsApp; log it in the CRM |
| Enquiry fields | ✅ age, experience, format, mode, branch, city, country, time zone, page, landing URL, UTM | — | — |
| Qualification | ✅ rule-based score (`src/lib/lead-score.mjs`) | Weights not fitted to outcomes | Re-tune after 50 outcomes |
| Demo booked / attended / enrolled | ⛔ not fed back from the CRM | Cannot compute the enquiry → enrolment rate | Weekly CRM export (template §4) |

**Qualified lead (definition):** a parent or guardian, or an adult learner, who (1) asked for a demo or enrolment, (2) gave a working WhatsApp number, (3) is in a market we serve (offline: Coimbatore only), and (4) is age 4+.

### Visitors needed for 10 qualified enquiries a day (all **E**: no measured rates exist yet)
Formula: daily visitors = 10 ÷ (visit→enquiry rate × share of enquiries that qualify).

| Visit→enquiry | 60% qualify | 80% qualify |
|---|---|---|
| 1% | 1,667/day | 1,250/day |
| 2% | 833/day | 625/day |
| 3% | 556/day | 417/day |

These rates are planning assumptions, not benchmarks for this site. **Replace them with measured rates** after 4 weeks of GA4 + CRM data. Organic traffic was never measured, so the gap to target cannot yet be stated.

## 6. Prioritised 30-day plan (from 2027-01-04)
| Week | Owner actions (⛔) | Implementation (site/docs) |
|---|---|---|
| 1 | Deploy this branch after review. Set `PUBLIC_GA4_ID`; verify GSC and Bing; submit the sitemap. Confirm CRM secret rotation. Send the GBP URL. Update GBP website link with the UTM (local strategy §2.4). | Add the GBP URL to `SOCIALS`; request indexing of /chess-classes-saibaba-colony/ and /online-chess-classes-india/ |
| 2 | GBP: categories, description, services, photos, first post. Ask for the CDCA listing. Start review requests. Coach review of calendar #1–4. | Publish calendar #1–4 after review; Justdial/Sulekha/UrbanPro listings checklist |
| 3 | Decide: offline fee (publish or not), opening hours, coach-continuity/rescheduling policy. Resolve the "Coach Vinoth" testimonial and the 70/80 stats. | Apply owner decisions to `consts.ts`, `pricing.ts`, FAQ; calendar #5–8 |
| 4 | Export CRM outcomes (demo/enrolled) for the month. | First weekly report with real GSC/GA4/CRM numbers; first AI visibility log; replace funnel estimates with measured rates |

## 7. Not done / not claimed
No rankings, traffic, search volumes, review counts or AI citations are claimed.

| Item | Status |
|---|---|
| Rich Results Test | 🟡 after deploy |
| Core Web Vitals field data | 🟡 after deploy |
| Local pack positions | 🟡 need a Coimbatore-located check |
| Reddit, Quora and PAA research | Not possible with the available tools |
