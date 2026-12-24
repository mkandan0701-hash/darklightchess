# 06 Technical SEO issue list
| Priority | Issue | Status |
|---|---|---|
| P1 | Home LCP 3.7s lab | partially addressed, verify post-deploy |
| P1 | CRM secret was public in git history | api relay in place; **owner must rotate secret** and set `CRM_WEBHOOK_SECRET` |
| P1 | No GSC/Bing/GA4 data (set `PUBLIC_GA4_ID`) | owner access |
| P2 | 8 title/description length warnings | known, low |
| P2 | Images JPEG only | needs sharp/WebP pass, measured gain on gallery only |
| P2 | http to www redirect hops (Vercel domain setting) | owner |
| Done | Tap targets; non-blocking emoji font | this pass |
Passing: canonicals, hreflang, JSON-LD set, robots, sitemap (58 built, noindex excluded), single H1, `npm test` 0 errors.
