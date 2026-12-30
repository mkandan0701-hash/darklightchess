# Darklight Chess Academy website

Astro 7 static site deployed on Vercel. Canonical origin: `https://www.darklightchess.com` (always `www`, trailing slashes).

## Commands
- `npm run dev`: local dev server
- `npm test`: `astro build` + `scripts/seo-check.mjs`. **Run before every commit.** It must show 0 errors; warnings must not increase.
- `node seo-agent/cli.mjs <monday…saturday|keywords|technical|aeo-geo|report|doctor>`: weekly SEO modules
- `node scripts/build-seo-keywords.mjs`: rebuild `seo/research/*-keywords.csv` (run `npm run build` first; it checks targets against `dist/`)

## Single sources of truth (edit here, never hard-code in pages)
| What | File |
|---|---|
| Name, NAP, branches, socials, opening hours | `src/consts.ts` |
| Country pages (content, FAQs, related posts, lastUpdated) | `src/data/markets.ts`, `src/data/markets-intl.ts` |
| Prices | `src/data/pricing.ts` |
| Coaches and FIDE IDs | `src/data/coaches.ts` |
| Levels and ages | `src/data/levels.ts` |
| hreflang cluster and noindex list | `src/lib/seo.ts` |
| Lead scoring | `src/lib/lead-score.mjs`; form in `src/components/EnquiryForm.astro` + `public/assets/js/main.js`; relay `api/lead.js` |
| AI-readable summary | `public/llms.txt`, `public/llms-full.txt`: keep in sync with the files above |

## Hard rules
- **No invented facts:** search volumes, rankings, traffic, statistics, reviews, testimonials, credentials, awards, prices, opening hours or parent quotes. Missing data is written `unavailable`. Every statistic carries a linked, dated source.
- **Keep existing URLs.** No folder restructures. A new country or city page needs unique local value (no doorway pages). Check `seo/research/international-keywords.csv` for an existing target first.
- **Never publish unreviewed content.** New blog posts are `draft: true` until a coach reviews them (`reviewedBy`). New markets are `published: false`.
- **Coimbatore:** local SEO targets only the **Saibaba Colony** branch (`/chess-classes-saibaba-colony/`). Sowripalayam and Thoppampatti (Kurudampalayam, added 2026-12-31; street address and PIN not yet confirmed) stay listed as-is (address, map, footer). Don't remove them, and don't build pages or schema for them. No branch exists in RS Puram, Vadavalli, Gandhipuram, Peelamedu or Singanallur, so no pages for them.
- **No offline price** anywhere until the owner confirms one (`seo-check` fails on price text on the Coimbatore offline pages).
- **Lessons are online and live, from India.** Don't claim chess cures screen addiction, or that lessons are screen-free.
- **Secrets:** CRM keys live only in Vercel env vars. Never commit `.env*`.
- Log every SEO change in `seo/implementation/seo-changelog.md`, with what was and wasn't verified.

## Docs
- `seo/README.md`: index of research, strategy, calendar, reports.
- The older docs are kept for history: `docs/`, `research/`, `reports/`.
- Skills: `.claude/skills/darklight-seo/` (all markets + Coimbatore), `.claude/skills/europe-chess-growth/` (Europe detail).

## Windows notes
- PowerShell 5.1 `Get-Content`/`Set-Content` corrupt UTF-8: use bash or `-Encoding utf8`.
- Python is not installed; use node for scripts.
