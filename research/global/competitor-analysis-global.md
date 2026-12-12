# Competitor analysis: Global (US, Canada, Australia, UAE, India-based)

Compiled 2026-12-13. Companion to `research/europe/competitor-analysis.md` (13 Europe competitors, not repeated here, except where a Europe competitor also dominates another market).

## Method and limits
- Sources: WebSearch snippets, WebFetch page reads (converted to text by a summariser), and direct HTTP checks of `/llms.txt` and homepage JSON-LD. No SEO tool was connected.
- **Traffic, ranking keywords, backlinks and search volumes: `unavailable` for every competitor.** None are estimated here.
- WebSearch is US-only, so non-US SERP descriptions below come from result lists for market-worded queries, not from local-IP SERPs. Treat them as indicative; verify with a rank tracker per country.
- Many "best chess classes in X" results are self-published by Kingdom of Chess (ranks itself first). They are not independent reviews and are not counted as reviews.
- Schema/llms.txt were checked on the **homepage only**. "No JSON-LD" means none in the raw homepage HTML; it could be injected by JavaScript. Outschool's `/llms.txt` returned an HTML app page, so it is recorded as "no real llms.txt".
- `n/r` = not shown on pages read. `unavailable` = cannot be known without a tool.
- Darklight reference point (from the Europe file): about ₹1,000/hour, roughly 10 EUR indicative.

## Competitor set (19 entries; Chess Gaja also appears in the Europe file, so 18 new)

### United States
| # | Competitor | Pricing seen | Format | Coach credentials | Positioning | Screen-time / focus / parent messaging | Reviews | Content | Schema / FAQ / llms.txt | Exploitable weakness |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | [MM Chess Academy](https://www.mmchess.org/) (Chicago) | Homepage schema shows Offers at $160 and $280 (unit not stated; do not assume per month) | 1-on-1 online, plus school after-school programs | "Master-titled" coaches, "Chess Steps Method" up to about 1200 Elo | Affordable lessons from masters | Not seen | Schema AggregateRating present; value and count not captured | Blog, local tournament guides | **Yes**: 6 JSON-LD blocks (Course, FAQPage, LocalBusiness, AggregateRating); **real llms.txt** (Wix, with MCP endpoint) | Curriculum stops near 1200 Elo; no screen-time angle; US-local framing |
| 2 | [Chess Max Academy](https://chessmaxacademy.com/online-school/fall-semester/) (New York area) | **$700/semester** (ages 5-9 levels, 60 min) and **$1,100/semester** (stronger groups, 90 min); trials $40-$60 | Live Zoom groups by USCF level, plus app | "Master Coaches" trained by GM Maxim Dlugy; no individual bios | Level-based, GM-lineage, competitive | None | 8 on-site testimonials, no platform, no star rating; several are about in-person | None seen | No JSON-LD, no FAQ, llms.txt blocked (HTTP 406 to my request) | Tuition is high (semester lump sum); no named coaches; no parent-outcome messaging |
| 3 | [US Chess Academy](https://www.uschessacademy.com/blog/screen-time-management-online-chess-students) (Manhattan, Knight Quest LLC) | Private online from $100/hour at the "Coach" tier (GM tier not seen) | Online private, in-person, group | Tiered instructors; credentials not read | Local, flexible, "healthy digital habits" | **Yes, but defensive**: a blog post on managing screen time, paired with a sell of online lessons | No testimonials on page read; BBB A+ logo | Blog (screen-time post visible) | JSON-LD with FAQPage, Offer; no llms.txt | Only competitor seen writing on screen time, but as risk management, not as a "chess replaces phone time" proposition; Manhattan-bound |
| 4 | [Chess Wizards](https://chesswizards.com/) | Not listed for online | Small online groups (up to 6) plus mostly in-school programs | "350+ instructors"; no titles | Trusted since 2002, 7,000+ students per semester | Frames chess as a **face-to-face, screen-free** activity (an awkward fit with its online product) | 3 testimonials on page; no platform count | Blog `/buzz/`, FAQ exist (not read) | No JSON-LD; no llms.txt | Brand is built on in-person, screen-free; online is secondary; no titled coaches |
| 5 | [Story Time Chess](https://storytimechess.com/) (formerly Chess at 3) | Not listed | Online, home, club, school; 25+ US locations plus Hampstead UK | "400+ tutors"; no credentials | Storytelling for ages ~3-7, life skills | Not addressed on homepage (a separate `kids-screen-time` blog post exists on a staging-style subdomain; not read) | 5 testimonials | Blog and FAQ linked | n/r | Young-child niche only; no competitive path or titled coaches |
| 6 | [Outschool](https://outschool.com/articles/best-online-chess-classes-for-kids) (marketplace, global) | **$22/class group, $37/session 1-on-1** seen; some GM private listings about $150/session | Many independent teachers, group and 1-on-1 | Varies; none vetted by Outschool for chess | Marketplace | Not as a brand message | One listing shows 4.8 from 5,844 reviews (per search summary); marketplace-wide counts `unavailable` | Strong guide content | No JSON-LD seen on homepage; no real llms.txt | No continuity, no single curriculum or named academy; parents choose among teachers |
| 7 | Premier Chess | `unavailable` (not found) | Private lessons, in-person and online worldwide (forum post) | "40 instructors including GM Mark Paragua" (self-posted, unverified) | n/r | n/r | None found | n/r | Not checked (domain not confirmed) | Thin web footprint; low threat in search |
| 8 | [ChessKlub](https://chessklub.com/about/) (Fort Mill SC; US, India, Saudi Arabia) | Not listed | In-person centres plus online worldwide, levels curriculum | Founders described as coach/tournament director and national-level player; "GMs and IMs" claimed in schema but unnamed | Mastery, life skills, ages 5-15 | None | None on page; location counts inconsistent (27/37/40) | Not seen | JSON-LD present; llms.txt `unavailable` (not checked) | Inconsistent claims; no pricing; no screen-time or parent message |

### Canada
| # | Competitor | Pricing seen | Format | Coach credentials | Positioning | Screen-time / parent | Reviews | Content | Schema / llms.txt | Exploitable weakness |
|---|---|---|---|---|---|---|---|---|---|---|
| 9 | [Chess Institute of Canada](https://chessinstitute.ca/front-page-rework/online/) | **CAD $19-$39 per class** (age/level), 4-8 week terms | Online groups by level, plus camps/tournaments | None on page; CFC rating targets | "Teaching life skills through chess" | None | None on page | Not seen | No JSON-LD; llms.txt 404 | No coach credentials, no reviews, no FAQ visible; group-only |
| 10 | King's Gambit Chess Academy (Kijiji listings) | **$70/month** (1 class/week), $150 for 10 lessons, private $50; 20% sibling discount (all from classified ads, may be dated) | Live online groups, ages 6-17; private | n/r | Free trial class | n/r | None | None found | No site found in results | Marketplace-classified presence only; no brand site surfaced |
| 11 | Vancouver Chess School | `unavailable` (contact only) | Online and in-person | Older Globe and Mail feature only | n/r | n/r | n/r | n/r | not checked | Dated press, no current pricing in results |

### Australia
| # | Competitor | Pricing seen | Format | Coach credentials | Positioning | Screen-time / parent | Reviews | Content | Schema / llms.txt | Exploitable weakness |
|---|---|---|---|---|---|---|---|---|---|---|
| 12 | [Sydney Academy of Chess](https://sydneyacademyofchess.com.au/chess-clubs/online-chess-classes-2025) | **AUD $150/term** (1 hr/week), $300 unlimited; advanced weekend $440/term (about $44/hr) | Live online groups (Whereby), plus Chess Squad practice platform ($79.95 regular for 12 months) and private lessons | Director FM Brett Tindall (26+ years, per listing); weekend FIDE Instructor with 10+ years; weekday coaches not listed | Term-based, school-calendar structure | None | None on page; Kidsbook listing | Not seen | No JSON-LD; llms.txt 404 | Australian-time, term-bound; no reviews, FAQ, screen-time message; likely weak for evenings in other time zones |

### UAE
| # | Competitor | Pricing seen | Format | Coach credentials | Positioning | Screen-time / parent | Reviews | Content | Schema / llms.txt | Exploitable weakness |
|---|---|---|---|---|---|---|---|---|---|---|
| 13 | [Chess Gaja](https://chessgaja.com/uae/) (Utrecht/India-linked, also in the Europe file) | Fee table page not retrievable; schema Offers present; INR payments only for limited options; paid 2-hour starter instead of free trial; no NRI scholarships | Zoom 1-on-1, group, corporate; Gulf time slots; monthly tournaments; AI class summaries | "All FIDE-titled or experienced"; founder GM; ranges "FIDE-rated to GM" | International academy, "5,000+ students, 40+ countries" (self-claim) | Not addressed; parent pitch is timings, English fluency, no language barrier | Schema AggregateRating **4.9 from 179 reviews** (platform not stated) | **Heavy programmatic country/city pages** and blog | **Yes**: LocalBusiness, Offer, AggregateRating, no FAQPage schema; **real llms.txt** | Paid trial; no screen-time angle; claim volume high but no named coach roster on page |
| 14 | Rook Chess Academy (Dubai) | `unavailable` | Online/in-person per listicles | n/r | n/r | n/r | n/r | n/r | `rookchess.com` redirected to a domain-for-sale page when I fetched it; the listing may be stale | Possibly defunct; only appears in competitor listicles |

### India-based, serving diaspora and international families
| # | Competitor | Pricing seen | Format | Coach credentials | Positioning | Screen-time / parent | Reviews | Content | Schema / llms.txt | Exploitable weakness |
|---|---|---|---|---|---|---|---|---|---|---|
| 15 | [Kingdom of Chess](https://kingdomofchess.com/) | Free 45-min trial, then quoted; **public prices not shown**; one listicle shows INR 28,999 for a plan | Groups of 4-6 or 1-on-1, 45 min, 2/week; Saturday masterclass, Sunday tournaments, AI tutor, parent dashboard, monthly report cards | Claims 100+ coaches, 10+ GMs, 30+ titled | "Premium" academy, ages 4-18, 10,000+ families in 50+ countries (self-claim), DPIIT recognised | Parent tools (dashboard, relationship manager) but **no screen-time message** | Own claim "4.9 Google"; **Trustpilot 4.1 from 23 reviews**; complaints about muted students, falling interest, and unverified staff-pay claims | **Heaviest**: country and city listicles in all five markets, self-ranked | **Yes**: FAQPage, Person, Credential, VideoObject; **real llms.txt** | Self-ranking listicles are low trust; no public prices; thin independent reviews; no screen-time message |
| 16 | [Superior Chess Academy](https://superiorchessacademy.com/) (Bengaluru) | **Published**: group INR 2,500/month; semi-private INR 3,500; 1-on-1 INR 7,200/month (8 sessions) in daytime IST, or **USD 120/month** (about $15/session) for early/late slots | Group (max 8-10), semi-private (3-4), 1:1 | "FIDE-rated coaches" | Worldwide live online, ages 5+, free trial on WhatsApp | None found | Not captured | Not assessed | **Yes**: FAQPage, SpeakableSpecification, Organization; **real llms.txt written for AI answers**, with fees | Best AEO setup in the set; priced in USD for diaspora hours. Closest price comparator: about $15/session is above Darklight's roughly ₹1,000 |
| 17 | [Archer Chess Academy](https://archerchessacademy.com/) (India) | Not listed; free demo | Online, levels Beginner to Expert, ages 4-15 | FIDE-rated tutors; mentor GM Thejkumar M. S. | "India's Best"; serves 20+ countries via country/city pages | None | None on page | Blog (openings/tactics/guides) plus country pages | **Yes**: FAQPage; **real llms.txt** with country list | Pure chess-content blog, nothing parent-facing; no pricing, no reviews on page |
| 18 | [MindMentorz](https://prospectus.mindmentorz.com/) (Bengaluru, since 2017) | Not listed; first session "free (INR 3,000+ value)" | Live online and offline, 3 levels | Chief mentor Arena GM; FIDE-certified coach; a "GM-led team" claim with only one title shown | Structured thinking over casual play | **Yes, explicitly**: speaks to parents of kids stuck on screens/video games and with poor focus | "360+ 5-star reviews", "5,000+ students" (platform unnamed, no visible testimonials) | n/r | Basic Organization/BreadcrumbList only; no FAQ schema; llms.txt 404 | Closest messaging overlap with Darklight, but locally targeted at Indian parents (INR, Bengaluru) and unverifiable reviews |
| 19 | [Venture Chess Academy](https://venturechessacademy.com/?p=7770) (Puttur, Karnataka) | Quote only | 1-on-1 and group; 16-48 session levels | "ICF-rated" claim (the correct body is FIDE), no names | Ages 3+/4+ (page conflicts) | None; **blog covers screen time for young chess players** | About 8 short testimonials | Blog exists | Minimal schema; llms.txt 404 | Inconsistent claims; small footprint |


## SERP crowding for "online chess classes for kids" (indicative; WebSearch is US-only)
| Market | What dominated result lists | Crowding |
|---|---|---|
| US | Outschool classes (many), Kingdom of Chess `/usa`, Tinybeans/local roundups, Chess Max, MM Chess, Lichess coach directory, school-jumbula pages | **High**: marketplace, brand and directory results mixed, with a long tail of local clubs |
| Canada | Kingdom of Chess listicles (many city pages), Chess Institute of Canada, Kijiji ads, Chess Gaja Canada pages, Outschool | **Medium**: mostly listicles and classifieds; few strong brand sites |
| Australia | Sydney Academy of Chess, kidsbook.com.au listings, Chess Gaja, Kingdom of Chess, Outschool, Lichess coaches | **Low-medium**: one established local brand; rest are third-party |
| UAE | Kingdom of Chess listicles, Chess Gaja (many UAE pages), tutor marketplaces, Edarabia/Edoxi directories | **Medium**: two aggressive India-linked brands plus directories; local academies thin |
| India (for NRI/diaspora queries) | Kingdom of Chess (multiple pages), Chess Gaja, Superior, Archer, Lichess team pages, UrbanPro/Superprof | **High**: many India-based academies, strong programmatic content |

Common pattern: **Kingdom of Chess and Chess Gaja appear in every market**, using location-page templates. Neither was seen leading with screen-time messaging.

## Cross-market patterns
1. **Structured data and AI-readiness are no longer rare among the leaders.** Real `llms.txt` found on Kingdom of Chess, Chess Gaja, MM Chess, Superior and Archer; FAQPage schema on five sites. Chess Max, Chess Institute of Canada, Sydney Academy and Chess Wizards had none. Having both is table stakes against the top tier, not a differentiator.
2. **Screen-time messaging is under-owned.** Only MindMentorz (India-local) speaks directly to screen-overuse parents; US Chess Academy and Venture Chess write about managing screen time but as a side blog. Chess Wizards uses "screen-free" as a selling point for in-person. No diaspora-facing academy was seen with a "chess instead of phone time" proposition.
3. **Pricing is often hidden.** Kingdom of Chess, Archer, MindMentorz, Story Time and ChessKlub publish no prices; only Superior, Chess Institute of Canada, Sydney Academy and Chess Max do.
4. **Review evidence is weak across the set.** Independent platform data seen: Kingdom of Chess Trustpilot 4.1 (23 reviews); an Outschool listing 4.8 (5,844); Chess Gaja schema 4.9 (179, platform unstated). Most others show a handful of site testimonials.
5. **Price anchors:** group classes about $19-$40/class (Canada, Outschool, Sydney); USD private about $15/session (Superior, off-peak slots) to $50-$100/hour (Canada, US), and up to $150 for GM sessions on marketplaces. Darklight at roughly ₹1,000/hour is far below US/Canada private rates (not verified as a comparable service tier).

## Ranking markets by competitive difficulty
| Rank (1 = hardest) | Market | Difficulty | Reason | Notes |
|---|---|---|---|---|
| 1 | US | High | Largest set of brands, marketplaces and directories; strong schema/llms.txt at MM Chess; Outschool authority | Highest willingness to pay, so best revenue per student if won |
| 2 | India (diaspora/NRI queries) | High | Many India-based academies, aggressive programmatic pages, published INR/USD fees at Superior | Mostly competes on price; Darklight shares geography with them |
| 3 | UAE | Medium | Chess Gaja and Kingdom of Chess dominate; local academies weak | Large Indian-origin parent base; both leaders also India-linked |
| 4 | Canada | Medium-low | Mostly listicles/classifieds; Chess Institute of Canada has no credentials/reviews | Large Indian-origin population (unquantified here) |
| 5 | Australia | Low-medium | One established brand (Sydney Academy), term-based and thin on trust signals | Time zone gap works against live Darklight sessions from India; confirm evening slots |

## Top 5 gaps Darklight can exploit
1. **Own the "chess instead of the phone" parent promise.** No diaspora-facing academy leads with it; MindMentorz is the only direct message and it is India-local. Back it with a plain-language page on how lessons are structured (session length, breaks, offline practice), not health claims. Do not cite the unverified AAP claim seen in one competitor blog.
2. **Publish transparent pricing in local currency.** Kingdom of Chess, Archer, MindMentorz and ChessKlub hide prices; Superior publishes. A clear per-hour or per-month USD/CAD/AUD/AED price with a free-trial path can be a trust edge. Check unit economics before publishing.
3. **Named coaches with verifiable FIDE profiles.** Chess Max, Chess Institute of Canada and Chess Wizards show no coach bios; Kingdom of Chess claims numbers but its reviews are thin. Linking each coach to FIDE/Lichess records is a credibility asset competitors lack.
4. **Independent review base.** Competitors rely on site testimonials or unnamed platforms. Collect verified Google and Trustpilot reviews with a visible count, and mark them up in schema with matching on-page text.
5. **Match the AEO/GEO baseline, then exceed it with parent-question content.** Superior, Archer, Kingdom of Chess, MM Chess and Chess Gaja already ship llms.txt and FAQ schema, so doing the same is parity. Differentiate with parent-intent answers: attention span by age, safe online lessons, session length, and time-zone planning for Indian-origin families abroad.

## Data still needed (tools required)
- Per-country SERP positions for "online chess classes for kids" and local variants (rank tracker with country settings).
- Ranking keywords, traffic and referring domains for Kingdom of Chess, Chess Gaja, Superior, Archer, MM Chess, Chess Max (Semrush/Ahrefs/DataForSEO): all `unavailable`.
- Page-level audits of the Superior and Chess Gaja fee pages and of MindMentorz's reviews source.
- Manual AI-answer test (ChatGPT search, Perplexity, Google AI Mode) to log which of these brands are cited.
- Verify Rook Chess Academy and King's Gambit still operate.
