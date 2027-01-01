# Weekly performance report: YYYY-Www (Mon DD – Sun DD)

Copy to `seo/reports/weekly/YYYY-Www.md` each Sunday. Extends `reports/weekly-report-template.md` with the Coimbatore, channel and AI sections.

**Rule:** every number is labelled **M** (measured, source named), **E** (estimate, method stated) or **UNAVAILABLE** (why). Never fill a cell from memory or a guess.

## 0. Data connections this week
GSC: ___ · GA4 (`PUBLIC_GA4_ID` live?): ___ · Bing Webmaster: ___ · GBP Insights: manual (`seo-agent/data/gbp-insights.csv` updated? Y/N) · CRM export: ___ · Keyword/backlink tool: ___

## 1. Search overview (GSC, last 7 days vs previous 7 and 4 weeks ago)
| Metric | This week | Δ wk | Δ 4 wk | Source |
|---|---|---|---|---|
| Organic clicks | | | | GSC |
| Impressions | | | | GSC |
| CTR | | | | GSC |
| Avg position | | | | GSC |
| Mobile share of clicks | | | | GSC device |
| Indexed pages | | | | GSC pages |

## 2. By country (GSC country filter + GA4 + CRM)
| Country | Market page | Impr. | Clicks | Pos. | Sessions (GA4) | Form leads (CRM) | Qualified | Demos | Enrolled |
|---|---|---|---|---|---|---|---|---|---|
| USA | /online-chess-classes-usa/ | | | | | | | | |
| UK | /online-chess-classes-uk/ | | | | | | | | |
| Australia | /online-chess-classes-australia/ | | | | | | | | |
| Canada | /online-chess-classes-canada/ | | | | | | | | |
| India (online) | /online-chess-classes-india/ | | | | | | | | |
| Netherlands | /online-chess-classes-netherlands/ | | | | | | | | |
| Germany | /online-chess-classes-germany/ | | | | | | | | |
| Switzerland | /online-chess-classes-switzerland/ | | | | | | | | |
| Other | | | | | | | | | |

## 3. Coimbatore local
**Google Business Profile** (copy from `seo-agent/data/gbp-insights.csv`; how to fill it: `seo-agent/data/gbp-insights-howto.md`). Write the change against the previous week in brackets.

| Profile | Period | Views | Searches | Calls | Directions | Website clicks | Rating | Reviews |
|---|---|---|---|---|---|---|---|---|
| Saibaba Colony | | | | | | | | |
| Sowripalayam | | | | | | | | |
| Thoppampatti (Kurudampalayam) | | | | | | | | |

| Metric | This week | Δ | Source |
|---|---|---|---|
| Impressions + clicks: /chess-classes-saibaba-colony/, /chess-academy-coimbatore/, /chess-classes-coimbatore/, /chess-classes-for-kids-coimbatore/ | | | GSC |
| Offline leads (CRM `Mode: Offline`) / with branch set | | | CRM |
| Local pack position for 5 tracked queries (from a Coimbatore device) | | | manual |

## 4. Lead funnel by channel (CRM notes: `[channel]` tag)
| Channel | Leads | HOT | WARM | COLD | Qualified* | Demo booked | Attended | Enrolled |
|---|---|---|---|---|---|---|---|---|
| organic search | | | | | | | | |
| AI assistant | | | | | | | | |
| campaign: google/organic (GBP link) | | | | | | | | |
| social | | | | | | | | |
| referral | | | | | | | | |
| direct (incl. WhatsApp without form) | | | | | | | | |
| **Total** | | | | | | | | |

\*Qualified = demo or enrolment request + working WhatsApp + served market (offline = Coimbatore) + age 4+ (see `seo/reports/initial-seo-audit.md` §5).

**Rates (M once data exists):** visit→lead ___ · lead→qualified ___ · qualified→demo ___ · demo→enrolled ___.
**Visitors needed for 10 qualified a day at this week's rates:** 10 ÷ (visit→lead × lead→qualified) = ___ (**E**, method shown).

## 5. Keywords and pages
- Top 20 queries (impr./clicks/pos.).
- New queries containing Coimbatore areas, "weekend" or "evening".
- Pages with more than 100 impressions and CTR below 1% are title/description rewrite candidates.
- Keyword file updates: `node scripts/build-seo-keywords.mjs` (after adding seeds).

## 6. AEO / GEO
- Featured snippets or PAA appearances observed (with query, date, screenshot) are **observations**, not rankings.
- Monthly: AI visibility log (`seo/strategy/aeo-geo-strategy.md` §6). Did any answer state a wrong fact? Which source was fixed?

## 7. Technical and mobile
`npm test` (errors / warnings) · GSC coverage errors · CWV (field data, mobile) · broken links · new 404s.

## 8. Content shipped
Posts published (with `reviewedBy`), pages improved, calendar items slipped (and why).

## 9. Next week
Top 3 actions · owner decisions needed · blockers.
