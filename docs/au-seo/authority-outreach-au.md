# Australia: authority, citations and outreach

Rules: no paid links, no fake listings, no invented reviews. List only true facts: we are an India-based academy teaching Australian students online, with no Australian address. Don't add an Australian address or phone number to any directory.

## 1. Chess bodies: be useful, don't advertise

| Organisation | Site (checked 2026-12-08) | Realistic opportunity |
|---|---|---|
| Australian Chess Federation | auschess.org.au | Read their policies on coach listings and advertising. Ask whether they list online coaches or providers. Don't ask for a link. |
| NSW Chess Association | nswca.org.au | Check their "new to chess" / coaching pages. Offer a free parent explainer (e.g. ratings) if they accept contributions. |
| NSW Junior Chess League | nswjcl.org.au | Event calendar. Possible sponsorship of a junior prize (paid sponsorship must be disclosed and is not a link purchase; link attributes are their choice). |
| Chess Victoria | chessvictoria.org.au | Same approach as NSWCA. |
| Chess Association of Queensland | caq.org.au | Same approach. |
| ACT Junior Chess League | actjcl.org.au | Junior events and school chess. Same approach. |
| South Australian Chess Association | sachess.org.au | Same approach. |
| Chess Association of Western Australia | URL not verified; confirm before contacting | Perth is the easiest scheduling fit (2½ h from IST). |

**Owner decision needed:** whether to become an ACF or state-association member or affiliate. That's a real relationship and is the strongest legitimate authority signal available.

## 2. Parent and activity directories (genuine listings only)

- **kidsbook.com.au**: Australian kids' activity marketplace. Lists online chess classes from other providers.
- **ActiveKids (NSW)** and similar state activity-voucher schemes: check eligibility. These usually require a registered Australian provider, so we probably **don't** qualify. Don't apply unless eligible.
- **Superprof AU**: a coach profile on a tutoring marketplace (fees apply). Only list real coaches, with their own profiles.
- **Outschool**: already in the "How did you hear" options, and has Australian families. A real class listing works as a citation.
- **Google Business Profile**: **do not** create an Australian listing. We have no Australian address, so it would breach Google's guidelines. The Coimbatore profiles remain the real ones.

## 3. Parenting publications and guest content

Pitch useful explainers, not ads. Candidates to research before contacting: brisbanekids.com.au (has covered kids' chess classes), similar "kids" city guides for Sydney, Melbourne and Perth, and school-holiday activity roundups. Each pitch should offer one specific piece:
- "How junior chess ratings work in Australia (ACF)"
- "Online vs in-person chess lessons: what parents should ask"
- "A parent's checklist for a child's first chess tournament"

## 4. Citations of our own content

Once the AU drafts are reviewed and live, they are the most linkable assets:
- `acf-chess-ratings-explained-for-parents`: clubs and junior leagues may link it from "new players" pages.
- `junior-chess-tournaments-in-australia-parents-guide`
- `how-much-do-chess-lessons-cost-in-australia`

## 5. AI search and GEO consistency checklist

- Same facts everywhere: name, "based in Coimbatore, India", "teaches students in Australia online", ages 4+, the free chess assessment, the price basis (INR with an indicative AUD figure).
- `llms.txt` and `llms-full.txt` now include an Australia section. Keep them in sync with `src/data/markets.ts`.
- `EducationalOrganization.areaServed` now includes Australia.
- Ask for **real** Australian parent testimonials with written permission (first name and city or state). Store the permission. Add them to `markets.ts` `proof.items` with `cite`.

## 6. Tracking outreach

Record every contact in a simple sheet: date, organisation, contact, ask, outcome, any link and its attributes. Review it on Fridays (see `seo-agent/weekly-workflow.md`).
