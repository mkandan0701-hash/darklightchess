# Australia: analytics, tracking and dashboard

## What's already in the code

| Item | Status | Where |
|---|---|---|
| GA4 | Loads only if `PUBLIC_GA4_ID` is set in Vercel at build time. **Not confirmed live**: the local build has no ID. | `src/layouts/BaseLayout.astro` |
| Consent banner | Renders only when GA4 is on. Analytics is off by default for the EEA, UK, Switzerland and Quebec. Australian visitors are tracked by default, with the banner shown. The privacy policy now has an Australia section (APPs, overseas processing, OAIC). This isn't legal advice: get it checked if you add advertising or remarketing tags. | `BaseLayout.astro` |
| Search Console verification | Meta tag, via `PUBLIC_GSC_VERIFICATION` | `src/components/Seo.astro` |
| Bing Webmaster verification | **New:** meta tag, via `PUBLIC_BING_VERIFICATION` | `src/components/Seo.astro` |
| Enquiry event | `generate_lead`. Now fires **only when the enquiry actually reached us**, and includes `lead_city` | `public/assets/js/main.js` |
| WhatsApp event | `whatsapp_click` with `link_placement` | `public/assets/js/main.js` |
| Lead attribution | Landing URL, UTMs and gclid are sent with each enquiry | `EnquiryForm.astro` |
| GTM | Not used, and not needed: GA4 is loaded directly | — |

## Manual setup (owner, about 1 hour)

1. **Vercel → Settings → Environment Variables:** confirm `PUBLIC_GA4_ID`, `PUBLIC_GSC_VERIFICATION` and `CRM_WEBHOOK_SECRET` are set. Add `PUBLIC_BING_VERIFICATION` (from Bing Webmaster Tools → Add site → HTML meta tag). Redeploy.
2. **Search Console:** submit `https://www.darklightchess.com/sitemap-index.xml`. Use URL Inspection on `/online-chess-classes-australia/` and click "Request indexing".
3. **Bing Webmaster Tools:** import the site from Search Console (fastest), or verify with the meta tag. Submit the sitemap.
4. **GA4 → Admin → Events:** mark `generate_lead` and `whatsapp_click` as **key events**. Register custom dimensions (event scope) for `lead_country`, `lead_city`, `lead_course` and `lead_page`.
5. **GA4 → Explore:** save a report with Country = Australia; Session default channel group = Organic Search; dimensions Landing page and Event name.
6. **Enrolments:** GA4 can't see payments. Add a "source" column in the CRM (copy from the lead's notes: Page, Landing, UTM) and a "paid" flag. Count paid enrolments by source monthly.

## Search Console: Australia views to save

- Performance → **Country = Australia**: clicks, impressions, CTR, position.
- Performance → Country = Australia → **Pages**: top landing pages.
- Performance → Country = Australia → **Queries**: what Australians search. Feed new questions into the FAQ and calendar.
- Pages report: confirm the AU page shows as **Indexed** (it was "Excluded by noindex" before 2026-12-08).

## The automated dashboard

`seo-agent/dashboard/index.html` reads `seo-agent/dashboard/data.js`, which `node seo-agent/cli.mjs report` writes every Saturday. Open the HTML file locally in a browser.

- **Australia tab:** appears once a report has run with Search Console and GA4 connected. It shows organic clicks, impressions, average position, top landing pages, top queries, organic sessions, enquiries and lead conversion rate.
- **KPI coverage:**

| # | KPI | Source | Automated? |
|---|---|---|---|
| 1 | Organic clicks from Australia | GSC (country = aus) | Yes, once GSC credentials are set |
| 2 | Australia impressions | GSC | Yes |
| 3 | Average position | GSC | Yes |
| 4 | Top landing pages | GSC (page, country = aus) | Yes |
| 5 | Demo bookings (enquiries) | GA4 `generate_lead`, country = Australia | Yes, once GA4 credentials are set |
| 6 | Lead conversion rate | enquiries ÷ organic sessions (AU) | Yes |
| 7 | Paid enrolments from organic search | CRM | **No:** manual monthly count |

- **Agent credentials** (free Google APIs; no paid tools needed): `GOOGLE_SERVICE_ACCOUNT_JSON`, `GSC_SITE_URL`, `GA4_PROPERTY_ID`. Run `node seo-agent/cli.mjs doctor` to see what's missing.

## Keyword rankings

No rank-tracking tool is connected, and none is required. Use the Search Console average position for each query (country = Australia) as the ranking source. Volumes in `keywords-australia.csv` stay `unavailable` until you export Google Keyword Planner data for Australia (free with a Google Ads account) and paste it in.
