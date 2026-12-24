# 04 International SEO audit
Decision: keep flat URLs (`/online-chess-classes-<country>/`); no /usa/-style migration.
- Country pages exist for USA, UK, AU, CA, IN, DE, NL, CH, IE, UAE/Gulf, Europe hub, Coimbatore. hreflang reciprocity and sitemap/noindex consistency pass `scripts/seo-check.mjs`.
- Strengths: localized FAQs, time-zone tables, local rating-body context (ECF, DWZ, USCF, CFC, ACF) and cost posts per country.
- Gaps: only 14 of 51 posts live (37 drafts need coach review, `docs/seo-audit-2026-12.md` C1); NL and CH have no supporting posts; currency/pricing per country depends on `src/data/pricing.ts` facts the owner must confirm; zero real testimonials per market (`proof.items` empty).
- No GSC/GA4 country data connected, so country performance is unknown.
Details: `docs/seo-audit-2026-12.md`, `research/europe/*`, `docs/na-seo/*`, `docs/au-seo/*`.
