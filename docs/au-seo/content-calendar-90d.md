# Australia content calendar: 90 days (14 Dec 2026 – 14 Mar 2027)

**Cadence requested:** 2 SEO articles, 2 FAQ/AEO articles and 1 parent article per week, plus 1 detailed guide per month.

**Reality check:** that is about 65 pieces in 13 weeks. The repo already holds **27 unpublished drafts** (`draft: true`), and each needs a coach to review it before it goes live. The plan uses them first, so most slots are "review and publish" rather than "write from scratch". If review capacity is short, keep the **bold** items and drop the rest. Quality beats volume, and thin mass-produced posts can hurt the whole site.

**Rules for every piece:**
- Nothing goes live until a human sets `draft: false` and, after a coach has actually checked it, `reviewedBy`.
- Answer the question in the first 40–60 words, use clear H2s, and add an FAQ block.
- Use only facts you can cite. Link the AU page or the most relevant course page.

**Seasonality:**
- Australian summer school holidays run from late December to late January.
- The Australian Junior Championships are usually held in January.
- Term 1 starts in late January or early February. This is the window when families choose after-school activities, so push the AU page and the cost guide then.

Legend: **E** = existing draft to review, **N** = new AU draft already written (this PR), **W** = to write.

## Month 1: December – January (holidays and tournaments)

| Week of | SEO article 1 | SEO article 2 | FAQ/AEO 1 | FAQ/AEO 2 | Parent article |
|---|---|---|---|---|---|
| 14 Dec | **N: Online chess coaching for kids in Australia: parent's guide** (monthly guide) | **N: ACF ratings explained** | E: how-many-chess-lessons-does-a-beginner-need ("How many classes a week?") | E: first-30-days-of-learning-chess ("What should beginners learn first?") | E: how-parents-can-help-their-child-improve-at-chess |
| 21 Dec | **N: Junior chess tournaments in Australia** | E: chess-tournament-preparation-checklist-for-kids | E: benefits-of-chess-for-kids (add credible citations or cut claims) | W: "Can a 4-year-old learn chess?" | E: what-parents-should-expect-at-their-childs-first-chess-tournament |
| 28 Dec | E: how-to-prepare-for-your-first-chess-tournament | E: chess-tactics-every-beginner-should-know | E: how-often-should-kids-practice-chess | W: "How long are chess lessons for kids?" | W: "Holiday chess: 10 puzzles to keep skills sharp over summer" |
| 4 Jan | E: chess-rules-for-beginners | E: common-chess-mistakes-beginners-make | E: when-should-a-child-start-playing-chess-tournaments | W: "Do kids need a chess set for online lessons?" | E: how-to-teach-a-child-chess |

## Month 2: January – February (back to school)

| Week of | SEO article 1 | SEO article 2 | FAQ/AEO 1 | FAQ/AEO 2 | Parent article |
|---|---|---|---|---|---|
| 11 Jan | **N: How much do chess lessons cost in Australia?** | E: best-chess-openings-for-beginners | W: "Is online chess coaching good for shy children?" | W: "What is a good chess rating for a 10-year-old?" | E: chess-and-problem-solving-skills-in-children (citations needed) |
| 18 Jan | **W: Chess lessons for beginners: complete guide** (monthly guide; consolidates rules, tactics and openings drafts) | E: how-to-analyze-your-chess-games | W: "Group or one-to-one chess lessons for a 6-year-old?" | W: "How long does it take a child to learn chess?" | W: "Choosing an after-school activity: where chess fits" |
| 25 Jan | **W: Online vs in-person chess coaching for children** (general version of the Coimbatore post) | E: how-to-improve-at-chess-faster | W: "Chess.com or ChessKid vs a coach: what's the difference?" | W: "What happens in a free chess assessment?" | W: "Balancing chess with homework in Term 1" |
| 1 Feb | E: how-to-improve-your-chess-rating | W: "Interschool chess in Australia: how to get your child's school involved" | W: "How do I know if my child is good at chess?" | W: "Does my child need to know the rules before lessons?" | W: "Screen time and online chess: a parent's view" |

## Month 3: February – March (consolidate and optimise)

| Week of | SEO article 1 | SEO article 2 | FAQ/AEO 1 | FAQ/AEO 2 | Parent article |
|---|---|---|---|---|---|
| 8 Feb | **W: Junior chess in Sydney: leagues, clubs and online coaching** (only with researched local detail: NSWJCL, clubs, events; no implied local branch) | W: "How to help your child improve at chess" (merge into the existing parent draft if they overlap) | W: "What age do kids play their first rated game?" | W: "Can online lessons prepare kids for over-the-board play?" | W: "How to talk to your child about losing" |
| 15 Feb | **W: Junior chess in Melbourne** (same rules) | Refresh the AU page from Search Console queries | W: "How many games should a child play per week?" | W: "What is a chess clock and how do kids use it?" | W: "Siblings learning chess together" |
| 22 Feb | **W: Monthly guide: a parent's handbook to the first chess tournament** (consolidates tournament drafts) | Refresh top 3 AU-impression pages | W: "Does chess help with maths?" (only with credible studies; otherwise skip) | W: "What does a chess coach actually teach?" | W: "Progress you should expect in the first 3 months" |
| 1 Mar | W: Brisbane/Perth guide, **only if** Search Console shows real demand | Content pruning: merge or noindex weak posts | W: Next FAQ from Search Console queries | W: Next FAQ from Search Console queries | W: Next parent topic |
| 8 Mar | Quarter review: update this calendar from Search Console and leads | — | — | — | — |

## Per-article checklist (copy into the brief comment at the top of each draft)

- Search intent and funnel stage
- Primary keyword and 2–4 secondary keywords (from `keywords-australia.csv`)
- SEO title (65 characters or fewer) and meta description (about 155 characters)
- Slug: lowercase, hyphenated, no dates
- Direct answer in the first 40–60 words
- At least 2 internal links (AU page, a course page, a related post) and 1 or more authoritative external links (ACF, state association, FIDE)
- CTA (`nextStep` front matter)
- Image suggestion with alt text (use real academy photos where possible)
- Coach review, then set `reviewedBy`, then `draft: false`
