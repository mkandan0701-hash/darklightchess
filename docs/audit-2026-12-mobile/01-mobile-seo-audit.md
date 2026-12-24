# 01 Mobile SEO audit (2026-12-24, lab data on local build)
Method: Playwright + Chrome 159 against `dist/` (58 pages), Lighthouse 13 mobile preset. Not field data.

| Area | Result |
|---|---|
| Horizontal scroll, 9 widths x 58 pages | **0 cases** (see 02) |
| Mobile nav | Hamburger below 1360px (previous commit). Tap target was 38x41, fixed to 44x44 |
| Footer / contact link tap targets | Were 20-23px tall, now >=44px on <=1024px |
| Forms | Usable at 320px, no overflow after adding 2 fields. Honeypot + validation + consent already present |
| WhatsApp | Link in form success/error, `whatsapp_click` GA4 event exists |
| Images | `Img.astro` writes width/height at build, lazy by default, CLS 0 on all tested pages. Still JPEG (no WebP/AVIF) |
| Mobile indexing | Single responsive HTML, same content on mobile and desktop, viewport meta present (SEO score 100) |
| Remaining | Inline text links (20-31px) in body copy; allowed under WCAG 2.5.8 inline exception. 11px uppercase labels (0.7-0.78rem) |
