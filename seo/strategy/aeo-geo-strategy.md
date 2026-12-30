# AEO and GEO strategy

Updated 2026-12-31. Goal: Darklight's pages give the direct answer to parents' questions (featured snippets, People Also Ask, AI Overviews, voice), and AI assistants describe Darklight accurately. **No AI citation is guaranteed**, and none is claimed.

## 1. Gap analysis
| Area | Before | Now (2026-12-31) | Remaining gap |
|---|---|---|---|
| Answer-first block (40–60 words) | 7/8 market pages, key service pages | + India, Coimbatore hub, Saibaba Colony page | Blog posts without one (audit each in review) |
| Question headings with direct answers | Country pages, FAQ page | + hub (9 parent questions), country parent sections | Calendar posts follow the template |
| FAQ schema matches visible text | ✅ enforced by `seo-check` | ✅ | — |
| LocalBusiness | Hub only | + Saibaba Colony page (same `@id`) | Hours, geo (owner) |
| Organization entity | founders, sameAs socials | founders now carry their FIDE profile in `sameAs` (2026-12-31) | GBP URL in `sameAs` (owner to send) |
| llms.txt / llms-full.txt | yes | + Saibaba Colony page, batch facts, "fees not published" | Keep in sync with `consts.ts` on every fact change |
| Topic clusters by parent problem | implicit | mapped below | Hub "parent guides" block on /learn/ (planned) |
| External entity mentions | socials | competitor list mentions Darklight (no URL) | CDCA listing, press, directories |
| AI visibility measurement | none | log template below | Run monthly |
| Lead attribution from AI | none | `source_channel` = "AI assistant" (chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com, claude.ai…) recorded in CRM notes | Many AI apps send no referrer, so this undercounts |

## 2. Topic clusters (pillar → spokes)
| Problem | Pillar (existing) | Spokes (existing + calendar #) |
|---|---|---|
| A Screen time | /chess-instead-of-screen-time/ | reduce-screen-time post, Bildschirmzeit, Schulferien; #7, #19, #35, #51 |
| B Engagement and beginners | /chess-classes-for-beginners/, /chess-classes-for-young-kids/ | first-30-days, how-to-teach, rules, tactics; #2, #5, #10, #17, #25, #49 |
| C Choosing a coach | /coaches/ + /online-chess-classes/ | how-to-choose-an-online-coach, private-vs-group, compare (US); #3, #11, #18, #27, #34 |
| D Progression | /courses/ | roadmap, practice, improve faster, calculation; #1, #6, #13, #21, #26, #33, #41, #50 |
| E Tournaments | /tournament-chess-coaching/ | 8 tournament and rating posts; #9, #14, #22, #29, #38, #45 |
| F Parent guides and scheduling | /class-timings/, /pricing/ | cost posts per country; #15, #23, #31, #39, #47 |
| G International | /online-chess-classes/ hub + 8 market pages | country posts; #8, #16, #20, #28, #36, #40, #48 |
| H Coimbatore | /chess-academy-coimbatore/ + /chess-classes-saibaba-colony/ | 8 Coimbatore posts; #4, #12, #24, #32, #44 |

Every spoke links to its pillar and one commercial page. Each pillar links to its 3 best spokes.

## 3. Page template for answer engines
1. A question as the H1 or H2, in parents' words (from `parent-voice-database.csv`).
2. A direct answer in the first 40–60 words, with no hedging preamble.
3. The explanation, then a practical example.
4. Supporting facts with sources and dates.
5. A visible FAQ block (3–6 questions), which becomes FAQ schema automatically.
6. Internal links: pillar plus a commercial page.
7. A CTA: free assessment (WhatsApp as second option).

## 4. Entity fact sheet (single version of the truth)
Every surface (site, llms files, GBP, directories, social bios) must say the same thing. Source files are in brackets.

| Fact | Value | Source |
|---|---|---|
| Name | Darklight Chess Academy | `consts.ts` |
| What | Chess academy in Coimbatore, Tamil Nadu, India; live online classes worldwide; offline classes in Coimbatore | `SITE_DESCRIPTION` |
| Founder | Karuppasamy, FIDE ID 45033021 | `coaches.ts` |
| Co-founder and Head Coach | Manikandan, FIDE ID 45033064; Under-15 National Championship participant (2016), Tamil Nadu State medalist | `coaches.ts` |
| Coaches | Marimuthu K (Olympiad, Greece 2021); Gopinath (Open FIDE title winner); Mega Chakraborty (Asian silver medalist; World Women Championship (VI) 2024); Shankaranarayanan | `coaches.ts` |
| Main centre | 4th Street, NSR Rd, Saibaba Colony, Coimbatore 641011 | `consts.ts` |
| Ages and levels | From age 4; five levels, Beginner to Master; tournament preparation | `levels.ts` |
| Fees | Online from ₹1,000/hr; US$15/hr and CA$15/hr 1-to-1; offline fee not published | `pricing.ts` |
| First step | Free chess assessment | site |
| Contact | +91 83001 55259 (phone/WhatsApp), darklightchess64@gmail.com | `consts.ts` |
| **Unresolved (do not repeat until fixed)** | "70 Active Students" vs "80 Clients" (`stats.ts`); "500+ students" wording (audit H2); "Coach Vinoth" testimonial, who is not on the coach list | owner |

## 5. Building genuine external mentions
1. CDCA registered-clubs listing (see local strategy).
2. Accurate directory entries (Justdial, Sulekha, UrbanPro) linking the Saibaba Colony page.
3. Tournament results and photos (with permission) on GBP, Instagram and YouTube, each linking back.
4. Expert answers by the founders on parenting and chess Q&A sites (Quora, Mumsnet, chess.com forums), under their own names, helpful first, no link spam.
5. Community partners: the Erlangen & Herzogenaurach Tamil Sangam (already a partner) could link from its page.
6. Never fabricate awards, affiliations, reviews or "as recommended by ChatGPT" claims.

## 6. AI visibility log (run monthly, by hand)
Ask each assistant in a fresh session with no login history. Record the date, the answer's first 2 sentences, whether Darklight is named, and whether the facts are right.

| Prompt | ChatGPT | Gemini | Perplexity | Copilot | Google AI Overview |
|---|---|---|---|---|---|
| best chess academy in Coimbatore for kids | | | | | |
| chess classes near Saibaba Colony Coimbatore | | | | | |
| weekend chess classes in Coimbatore | | | | | |
| online chess classes for kids from India for US families | | | | | |
| chess lessons in English for kids in Germany | | | | | |
| how do I choose a chess coach for my child | | | | | |
| what is Darklight Chess Academy | | | | | |

Wrong facts in an answer → fix the source the assistant probably used (site, llms file, directory), then re-test next month.
