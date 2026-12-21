# Internal Linking Strategy

## Structure
- **Hub:** `/online-chess-classes/` (x-default). Every country page and every online-intent article links to it.
- **Country spokes:** `/online-chess-classes-<country>/` (india, usa, canada, uk, australia, ireland, germany, netherlands, switzerland, uae, qatar, saudi-arabia, kuwait-bahrain-oman, europe). Linked from the footer (published markets only), the hub, and the Europe hub for European countries.
- **Course pages:** beginners, young kids, one-to-one, tournament, advanced, homeschool. Each article links to the one that matches its intent via `nextStep`.
- **Trust pages:** `/coaches/`, `/about/`, `/pricing/`, `/class-timings/`, `/faq/`.
- **Local cluster (Coimbatore):** `/chess-academy-coimbatore/`, `/chess-classes-coimbatore/`, `/chess-classes-for-kids-coimbatore/` ↔ the 8 Coimbatore articles. Keep separate from international pages.

## Rules
1. Each article: 1 hub link, 1 course link, 1 country link where relevant, 1 to 2 related articles. No more than ~8 contextual links.
2. Descriptive anchors ("online chess classes for kids"), never "click here".
3. Country articles link to their country page and back; country pages list 2 to 3 related articles.
4. Don't cross-link Coimbatore pages into international pages except from the hub's India link.
5. Before publishing a draft, check that every linked blog post is live (drafts aren't built, so links would 404; `seo-check` only verifies built pages).

## Implemented in this round
- Europe hub now links to the new Switzerland page; footer lists it automatically (from the published market list).
- New drafts link to hub, course pages and sibling posts.
- `llms.txt` lists the Switzerland page.

## Next
- When the German drafts publish, link `/online-chess-classes-germany/` to them.
- After GSC data exists, add links from high-impression posts to the commercial page they should feed.
