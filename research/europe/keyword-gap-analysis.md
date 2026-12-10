# Keyword gap analysis: Europe

2026-12-10. **A true keyword gap (keywords where competitors rank and Darklight does not) cannot be computed yet.** It needs competitor ranking data (Semrush/Ahrefs/DataForSEO) and Darklight's own GSC queries; neither is connected. Everything below is a **content and intent gap**, inferred from the pages and SERPs observed in `competitor-analysis.md`, and must be validated before any content is commissioned.

## How to compute the real gap once data exists
1. Export Darklight queries from GSC (country filter per market; `seo-agent` module `keywords` does this when credentials exist).
2. Export each competitor's ranking keywords for its market from the chosen tool.
3. Gap = competitor top-20 keywords that are relevant, not present in `seo-agent/data/keywords.csv` or GSC. Append to the master CSV with `metric_source` set to the tool.
4. Re-run `build-keyword-db.mjs`; the script attaches real volume/difficulty automatically when they exist.

## Content / intent gaps (qualitative, to validate)
| # | Gap | Evidence | Where it fits | Confidence |
|---|---|---|---|---|
| 1 | **English-language kids' chess academy for Germany** (including "Indian kids in Germany") | Germany results were individual marketplace coaches; no dedicated academy surfaced | `/online-chess-classes-germany/` + blog | Medium: absence in 3 searches |
| 2 | **Switzerland: English-language online chess coaching** | No Swiss result at all in English | Europe hub now; dedicated page if GSC shows impressions | Low-Medium |
| 3 | **Diaspora framing** ("Indian kids", "NRI", "expat children") | No competitor seen using it in the results | All country pages, blog | Low-Medium: SERP check needed |
| 4 | **Expat time-zone logistics** ("lessons in CET after school, coach in India") | Competitors do not explain Europe-to-India timing | Country pages (time-zone table exists), FAQ | Medium |
| 5 | **Parent guide: online coaching effectiveness for children, with sources** | Search results returned only vendor claims, no independent evidence | Blog `is-online-chess-coaching-effective`: cite real studies on chess and cognition carefully; do not overclaim | Medium |
| 6 | **How children abroad take part in tournaments** (ECF, DSB, KNSB, Chess Ireland, Swiss federation) | Federation info not surfaced for non-UK countries | Blog + country FAQs | Medium |
| 7 | **Pricing transparency in EUR** | Chesscul shows pricing; Darklight pages show indicative conversions only | Pricing section; owner decision needed | Medium |
| 8 | **Ireland: online classes tailored to Indian-origin families (fast-growing community)** | Competitors are generic | Ireland page, blog | Medium |

## Competitor weaknesses to exploit ethically
- Self-ranking "best of" pages: answer the same intent with a transparent **"how to choose a chess coach" checklist** that also helps parents rule Darklight out.
- Marketplace thin pages: ship pages with named coaches, a curriculum, time-zone table and a free assessment.
- Vendor-only claims on effectiveness: publish cautious, sourced answers.

## Not claimed
No volumes, no difficulty, no traffic share, no estimates of how many enquiries any gap would yield.
