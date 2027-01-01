# Coimbatore local SEO strategy (offline classes)

Updated 2026-12-31.

## Scope (owner decisions)
- **Target:** local SEO is built around the **Saibaba Colony branch** (4th Street, NSR Rd, Saibaba Colony, Coimbatore 641011), the primary centre. It has a dedicated page, `/chess-classes-saibaba-colony/` (published 2026-12-31).
- **Sowripalayam:** the branch stays on the site exactly as before (address, map, footer). It gets no dedicated page, schema entity or promotion (owner, 2026-12-31).
- **No area pages** for places without a branch (RS Puram, Vadavalli, Gandhipuram, Peelamedu, Singanallur). They appear as "nearby areas" on the Saibaba Colony page and the hub, using wording already on the site.
- **Publishable facts:** weekend offline batches and weekday evening (after-school) offline batches. **Not publishable yet:** offline fee, opening hours, which coach teaches at the branch, batch size as a number.

## 1. Local keyword gap
Source: `seo/research/coimbatore-keywords.csv` (34 keywords). Volumes are unavailable, so priority comes from intent and fit.

| Keyword group | Page before 2026-12-31 | Now | Remaining gap |
|---|---|---|---|
| chess classes / academy / coaching in Coimbatore | hub + classes + kids pages | unchanged + hub answer block | Rankings unknown (needs GSC) |
| best chess academy in Coimbatore | hub (no "best" claim) | hub answers "where can I find good chess classes" honestly | Competitor list articles rank; earn inclusion with an accurate entry |
| chess academy near Saibaba Colony / chess classes Saibaba Colony | hub only | **dedicated page** | Index, then GBP link to it |
| weekend / evening chess classes Coimbatore | one FAQ on /class-timings/ | **branch page, hub, timings FAQ** | Blog #4, #12 in calendar |
| near RS Puram / Vadavalli / Gandhipuram | one sentence on hub | branch page "nearby areas" + hub | Do not create area pages |
| near Peelamedu / Singanallur | one sentence on hub | hub sentence (unchanged) | Hub only |
| offline activities / screen-free activities Coimbatore | none | keyword mapped to hub and branch page | Calendar item to write if GSC shows demand |
| chess tournament coaching Coimbatore | blog post | unchanged | Calendar #24 (after CDCA facts are verified) |

## 2. Google Business Profile (exists, so optimise it)
The owner confirmed a GBP exists. Work through this list in the GBP dashboard; none of it can be done from this repo.

1. **Primary category:** a chess-related category if offered, otherwise "Chess club" or "Educational institution". Add secondary categories such as "Tutoring service".
2. **Name:** exactly "Darklight Chess Academy". No keywords in the name (Google guidelines).
3. **Address:** must match `src/consts.ts` exactly: 4th Street, NSR Rd, Saibaba Colony, Coimbatore, Tamil Nadu 641011.
4. **Website link:** `https://www.darklightchess.com/chess-classes-saibaba-colony/?utm_source=google&utm_medium=organic&utm_campaign=gbp-saibaba`. The new lead form records this as `campaign: google/organic`, so GBP leads become countable.
5. **Hours:** add only real hours, then add them to `OPENING_HOURS` in `src/consts.ts` so the schema matches.
6. **Description:** first 250 characters: levels, weekend and after-school batches, free assessment. No prices unless confirmed.
7. **Services:** Beginner, Kids, Tournament preparation, One-to-one, Free chess assessment.
8. **Photos:** real classroom, board and entrance photos of the branch (with parents' consent for any child visible). A new photo every month.
9. **Posts:** one a week: tournament results (with permission), new batch starts, an event.
10. **Q&A:** seed with real questions parents asked on WhatsApp, answered by the owner.
11. **Reviews:** ask every family after their first month, in person and with a short WhatsApp link. **Never** incentivise, gate or write reviews. Reply to every review.
12. **Send the GBP URL** so it can be added to `SOCIALS`/`sameAs` in `src/consts.ts`. That links the website entity to the Maps entity.
13. **Record** the Performance numbers (views, searches, calls, directions, website clicks) plus rating and review count **weekly**, for all three profiles, in `seo-agent/data/gbp-insights.csv` (steps: `seo-agent/data/gbp-insights-howto.md`). The weekly report reads that file. A search-result summary claimed "4.9 from 32 reviews"; this has not been verified, so don't quote it until confirmed.

## 3. NAP consistency
- **Canonical website URL everywhere:** `https://www.darklightchess.com` (fixed in `docs/local-seo-citations.md` on 2026-12-31; the doc had the bare domain).
- **Single source:** `src/consts.ts`. Footer, hub, branch page, schema and llms files read from it.
- **Phone:** +91 83001 55259 on every listing.

## 4. Citations and local links (priority order)
| # | Action | Why |
|---|---|---|
| 1 | **Get listed on the CDCA registered clubs page** (cdcachess.com/registered-clubs). Darklight is absent although it organises CDCA children's tournaments (per a third-party list). | Most authoritative local chess citation; competitors are on it |
| 2 | Justdial, Sulekha, UrbanPro: claim or create the listing with exact NAP and the Saibaba Colony page URL | High local visibility in Tamil Nadu (see `docs/local-seo-citations.md`) |
| 3 | Bing Places, Apple Business Connect | Copy from GBP |
| 4 | Tournament coverage: write up academy and CDCA events on the blog and in GBP posts; pitch results to local Tamil and English papers (The Hindu Coimbatore edition, Dinamalar, Covai Post) | Genuine local mentions |
| 5 | Schools near Saibaba Colony: offer an inter-school tournament or a chess club demo; ask for a link from the school's events page | Relevant local links |
| 6 | Ask Kingdom of Chess and similar list articles to correct Darklight's entry (add website and address) | Accurate third-party data feeds AI answers |

No directory farms, paid links or link exchanges.

## 5. On-site work done (2026-12-31)
- `/chess-classes-saibaba-colony/`: answer-first block, address, map, directions, batches, nearby areas, levels, 7 FAQs (FAQPage schema), LocalBusiness schema reusing the existing `@id`.
- Hub `/chess-academy-coimbatore/`: answer-first block and the 9 parent questions (visible + schema), linked to the branch page.
- Internal links from the classes page, kids page, class-timings FAQ and footer.
- Lead form: an optional "Preferred Coimbatore branch" field for offline enquiries; CRM notes record branch and channel.
- `seo-check` blocks price text on Coimbatore offline pages until a fee is confirmed.

## 6. Next steps
Owner: GBP checklist, CDCA listing, offline fee decision, real hours, photos, review requests. Content: calendar items #4, #12, #24, #32, #44.

Measure the Maps and local pack from a Coimbatore device or with a local rank tracker, and GBP Insights for calls, direction requests and website clicks.
