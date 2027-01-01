# Google Business Profile numbers: weekly entry

No GBP API is connected, so these numbers are copied by hand into `gbp-insights.csv`. The weekly report (`node seo-agent/cli.mjs report`) reads that file. A profile with no row shows as `unavailable`, never as zero.

## Every Monday (about 5 minutes)
For each of the three profiles:
1. Open the profile (Google Maps app or business.google.com) → **Performance**.
2. Set the date range to the **last full week, Monday to Sunday**. GBP data lags a few days, so a Monday entry covers the week before last if last week isn't complete yet; write the actual dates.
3. Add one row to `gbp-insights.csv`:

| Column | Where it comes from |
|---|---|
| `period_start`, `period_end` | the date range you chose, as YYYY-MM-DD |
| `profile` | `saibaba-colony`, `sowripalayam` or `thoppampatti` (the Kurudampalayam profile) |
| `profile_views` | Performance → profile views (people who viewed the profile) |
| `searches` | Performance → searches that showed the profile |
| `calls` | Performance → calls |
| `direction_requests` | Performance → directions |
| `website_clicks` | Performance → website clicks |
| `rating`, `review_count` | the star rating and review count shown on the profile that day |
| `entered_on` | the date you entered the row |
| `notes` | anything unusual (a post, a new photo batch, a tournament) |

Leave a cell blank if GBP doesn't show it; the report prints `unknown`. Never estimate a number.

Example row (format only, not real data):
`2027-01-04,2027-01-10,saibaba-colony,0,0,0,0,0,0,0,2027-01-12,`

A row older than 14 days is shown as "stale" and left out of monthly totals.

## Later: automatic collection
The Business Profile Performance API can replace manual entry. It needs a Google Cloud project, an approved access request for the Business Profile APIs, and OAuth consent from the profile owner's Google account. Until that exists, keep entering the numbers by hand.
