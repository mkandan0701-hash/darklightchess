# SEO changelog (from 2026-12-29)

Newest first. Earlier history: `docs/seo-changelog.md`. Each entry lists what changed, what was verified and what was not.

## 2027-01-01: branch `gbp-tracking`: Google Business Profile tracking
- **New** `seo-agent/data/gbp-insights.csv` (header only, no data) and `gbp-insights-howto.md`, for weekly manual entry from GBP → Performance for the 3 profiles (Saibaba Colony, Sowripalayam, Thoppampatti/Kurudampalayam).
- `seo-agent/src/metrics.mjs`:
  - `collectGbp()` stores `gbp` in each week's metrics JSON.
  - The weekly report has a GBP table per profile, with the change against the previous entry.
  - The monthly rollup adds GBP calls, direction requests and website clicks.
  - Rows older than 14 days are flagged stale and kept out of totals. Blank cells show `unknown`, and a profile with no row shows `unavailable`.
- `seo/reports/weekly-performance-template.md` §0 and §3: per-profile GBP table. `seo/strategy/local-seo-strategy.md` §2.13: weekly, all profiles.

**Verified:** report output tested in isolation with an empty CSV (GBP section `unavailable`), with dummy rows in a scratch test that were not committed (table, change, stale flag, blank → `unknown`), and with an old metrics JSON that has no `gbp` (no crash; rollup shows `unknown`). `npm test` unchanged.
**Not verified:** no real GBP numbers yet. The Saibaba Colony profile's rating/review count ("4.9 from 32" in an earlier search summary) is still unconfirmed.

## 2026-12-31: branch `branch-thoppampatti`: third Coimbatore branch
**Site**
- **Added** `BRANCH_THOPPAMPATTI` in `src/consts.ts`: "Branch 3 — Thoppampatti (Kurudampalayam)". The map embed and directions use the owner's Google Maps pin. `BRANCHES` now has 3 entries, so the enquiry form, About, country-page branch lists and footer pick it up.
- `Branch.postalCode` is now optional; templates print the PIN only when it is set.
- Map card and address block added on `/contact/` and `/chess-academy-coimbatore/`. New `.maps-grid.three` CSS: 3 columns, 2 below 1100px, 1 below 820px.
- "Two centres" changed to "three centres", with all three named, in `SITE_DESCRIPTION`, the hub (answer block, quick facts, parent questions, FAQs), the classes and kids pages, FAQ, courses, about, online classes, the India market copy, `seo-agent` FACTS, `llms.txt` and `llms-full.txt`.
- Scope follows the owner's decision: the new branch is listed the way Sowripalayam is. No landing page, no LocalBusiness entity, no nearby-area claims, no batch or format claims. LocalBusiness schema is unchanged.

**Verified**
- `npm test`: 0 errors, 20 warnings (the same as the baseline).
- Built HTML: no "undefined" and no empty PIN on footer, contact, about or the India page. The form has 3 branch options. No branch is added to LocalBusiness JSON-LD.
- The Google Business Profile name "Darklight Chess Academy - Kurudampalayam" and the pin (11.0969538, 76.9335506) come from the owner's Maps link.

**Not verified**
- Street address, PIN code, opening hours, and the batches or formats offered at Thoppampatti: shown as `unavailable` or left out.
- Layout of the 3-card map grid in a real browser.

## 2026-12-31: branch `seo-intl-local`
**Site**
- **Added** `/chess-classes-saibaba-colony/` (`src/pages/chess-classes-saibaba-colony.astro`). It has an answer-first block, address, map, directions, weekend and after-school batches, nearby areas (RS Puram, Vadavalli, Gandhipuram), levels and 7 FAQs, with LocalBusiness schema reusing the existing `@id`.
  - The owner limited dedicated local work to Saibaba Colony. A Sowripalayam page was started and then removed before commit; Sowripalayam stays on the site exactly as before.
- **Coimbatore hub:** answer-first block and 9 parent questions (visible + FAQPage). Links to the branch page from the hub, classes page, kids page, class-timings FAQ and footer.
- **`Branch`** type in `src/consts.ts`: added `name`, plus optional `path`, `localBusinessId` and `nearbyAreas`. `LocalBusinessSchema` adds `hasMap` and `areaServed`.
- **Lead form and relay:**
  - `source_channel` and `referrer_host` captured on first landing (`public/assets/js/main.js`) and sent in CRM notes, the email and the GA4 `lead_channel` param.
  - `api/lead.js` puts the channel tag next to the score.
  - New optional "Preferred Coimbatore branch" select, shown only for Offline (`EnquiryForm.astro`).
- **Country pages** (`src/data/markets.ts`, `markets-intl.ts`):
  - One sourced parent-concern section each for US, UK, AU, CA, IN, DE, NL and CH.
  - India: answer block, quick facts and progress section added. **Fixed two FAQs copied from the UK page** (a £ price and an ECF rating answer).
  - Curated related posts for UK, IN, DE, NL and CH. `lastUpdated` set to 2026-12-31 on the edited pages.
- **Organization schema:** founders carry their FIDE profile URL in `sameAs`.
- **`llms.txt` / `llms-full.txt`:** Saibaba Colony page, batch facts, and "offline fees not published".
- **`scripts/seo-check.mjs`:** LocalBusiness required fields, one address per LocalBusiness `@id`, no price text on Coimbatore offline pages.
- **`docs/local-seo-citations.md`:** website URL switched to the canonical `https://www.darklightchess.com`.

**Research and docs (new `seo/` folder):** `research/` (parent problems, voice DB, competitor analysis, keyword files and seed), `strategy/` (international, local, AEO/GEO), `content/90-day-content-calendar.md`, `reports/` (initial audit, weekly template), this changelog. Added `scripts/build-seo-keywords.mjs`, `CLAUDE.md` and the `.claude/skills/darklight-seo/` skill.

**Verified**
- `npm test`: 0 errors, 20 warnings, the same as the pre-change baseline.
- No horizontal overflow at 320/360/375/390/414/768/1024/1280/1440 on the branch page, hub, classes page and contact (headless Chrome).
- The branch select shows and hides with the mode toggle.
- Lead relay tested with a mocked CRM: channel tag in the notes, `meta` stripped.
- The price check was negative-tested (it fails when a price is planted in a built page).
- 10 voice-DB rows spot-checked: 7 confirmed, 1 corrected, 2 blocked by the site.

**Not verified:** live indexing, Rich Results Test, CWV field data, local pack, real lead flow in production.

**Owner decisions recorded:** weekend and weekday-evening offline batches OK to publish; offline fee not confirmed; GBP exists; Saibaba-only local focus.
