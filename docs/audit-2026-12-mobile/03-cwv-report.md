# 03 Page speed and Core Web Vitals (LAB, Lighthouse mobile, local server, no CDN)
Field data (CrUX/PageSpeed Insights) is **not measured**: run after deploy. INP cannot be measured in lab; TBT shown as proxy.

| Page | Perf | LCP | CLS | TBT | Weight |
|---|---|---|---|---|---|
| / | 84 | 3.7s | 0 | 210ms | 1351KB |
| /online-chess-classes-usa/ | 98 | 2.0s | 0 | 0 | 274KB |
| /online-chess-classes-uk/ | 93 | 2.0s | 0 | 240ms | 368KB |
| /online-chess-classes-india/ | 98 | 2.0s | 0 | 0 | 434KB |
| /chess-classes-coimbatore/ | 95 | 1.8s | 0 | 230ms | 241KB |
| /contact/ | 94 | 2.1s | 0 | 180ms | 782KB |
| /blog/ | 98 | 1.8s | 0 | 110ms | 826KB |
| /online-chess-classes-switzerland/ | 98 | 2.0s | 0 | 0 | 366KB |

Accessibility 99-100, Best practices 100, SEO 100 everywhere.
**Home is the outlier** (LCP 3.7s > 2.5s target). Causes seen: render-blocking Google Fonts CSS, hero SVG backgrounds discovered late via CSS (563ms load delay), a 445KB Noto Color Emoji font request, 1.35MB total.
Change made: emoji font stylesheet now loads non-blocking (`GlobalPresence.astro`). **Effect not proven**: three repeat runs scored 51/77/82 (machine noise). Re-measure with PageSpeed Insights after deploy. Next candidates: self-host fonts, preload hero SVGs, WebP for gallery/hero JPEGs.
