# Scrappi

> Beyond bookmarks. Transforming chaotic browser tabs into a collaborative social library of ideas.

| | |
| --- | --- |
| Chapter | Past / Before Microsoft (client product, through Rubico) |
| Site page | `/work/scrappi/` (featured on the homepage) |
| Stage | Case study |
| Period | Apr 2021 - 2025 (4+ years) |
| My roles | Product designer, technical lead, frontend architect, project architect |
| Team | Led and scaled a cross-functional team from 3 to 18 (design, development, PM) |
| Skills | Product strategy, leadership, UX/UI design, system architecture, prototyping, stakeholder management |
| Tools | Figma, Zoho Sprints, Excalidraw, pen and paper, G Suite |

## The challenge

- **Business problem:** an ambitious but vague concept, "capture a user's journey
  online". The client needed a strategic partner to turn it into a focused,
  viable, marketable product.
- **User problem:** knowledge workers drown in information. Bookmarks are static,
  context-less, and siloed.
- **Opportunity:** a "second brain" for active sense-making and social discovery,
  stickier than any bookmarking tool.

## What I did

1. **Prototype the ambiguity.** Six months exploring ideas with prototypes (from Apr 2021).
2. **Get ready for beta (2022).** Partnered with the project coordinator to scale the
   team from 3 to 12, peaking at 18. Onboarded designers and developers, set up the
   shared Figma and development workflow, and mentored the team. Worked alongside
   remote designers when the client added a design agency. Translated strategy into
   user stories, wireframes, and specifications.
3. **Process.** Bi-weekly design and code reviews, collaborative workshops, two client
   meetings a week, two-week sprints with clear goals, near-weekly demos.
4. **One Scrap (2023).** Beta users were confused by rigid Scrap types (video, note,
   link). "I saved a video, but I just want to add a quick note to it..." With the
   client's CTO and the dev team, a month of whiteboarding new data structures and
   migration planning led to one flexible Scrap. Rolled out over two months with
   zero downtime.
5. **Capture anywhere (2023).** Capture was limited to the Chrome extension. I led a
   three-way solution: React Native iOS and Android apps, a revamped web capture
   flow, and an improved Chrome extension. Studied Pocket's mobile app. Mapped iOS
   and Android sharing differences: iOS gave no source link for shared text, so we
   designed specific handling. Default one-tap save, with tags and collections
   for people who wanted them. Context-aware copy-paste: a URL creates a webpage
   capture, text a note, images Scraps (even a slideshow).
6. **The intelligence layer (2024).** The client identified Cloudflare Workers
   Launchpad as a path to seed funding. I owned the technical track and built
   working proofs of concept on Cloudflare Workers: webpage summaries and
   conversational chat with saved content.

## Outcomes

| Figure | Meaning | On site |
| --- | --- | --- |
| 1,000 | Closed beta users acquired in 2 weeks after launch | Yes |
| 3x | Increase in scrap creation rate after the iOS and Android apps | Yes |
| 15% | Increase in Scraps created via the website after the improved UX | Yes |
| 2x | Time per session for users engaging with the AI features | Yes |
| 29 | Startups selected for Workers Launchpad Cohort #3, from hundreds of applicants | Yes (in outcome text) |
| 40+ | Investor network access through the cohort | Yes (in outcome text) |
| 15+ | Promising VC conversations | Yes (in outcome text) |
| (slide 22) | Cloudflare platform credits | No (pending question 15) |
| (slide 12) | Highest-billing agency project, share of billed hours | No (pending question 14) |

Cohort selection is a programme milestone, not a funding claim.

## Timeline

| Date | Milestone |
| --- | --- |
| Apr 2021 | Six months exploring ideas with prototypes |
| Dec 2021 | Locked the first MVP and assigned the team |
| Apr 2022 | Scaled the MVP to the first beta |
| Feb 2023 | Re-architected the system (One Scrap) |
| Sep 2023 | Started iOS and Android apps and faster web capture |
| Apr 2024 | Joined Cloudflare Launchpad Cohort #3; started AI features |
| Mar 2025 | Development moved to maintenance to focus on seed funding and marketing |

## Learnings

- **The power of a unified data model.** The costly re-architecture paid back in UX quality and velocity.
- **Leadership as leverage.** Creating systems and clarity mattered more than any screen;
  the team became a company case study for being close-knit and productive.
- **If I did it again...** Test the core information architecture during the MVP.

## Visuals (src/assets/work/scrappi/)

Slide compositions built from the layers marked exportable in Figma. Each piece keeps its
position on the slide (`src/assets/work/compositions.json`); `cover.webp` is a flattened
copy of `one-scrap` for the cards.

| Composition | Source slide | Pieces | Story moment |
| --- | --- | --- | --- |
| `web-library` | Scrappi 6 | 1 | Apr 2022, Scale the team, not just the scope |
| `before-after` | Scrappi 10 | 2 | Feb 2023, One Scrap |
| `scrap-flow` | Scrappi 9 | 1 | Feb 2023, One Scrap |
| `one-scrap` | Scrappi 11 | 1 | Feb 2023, One Scrap |
| `capture-flows` | Scrappi 15 (stacked) | 3 | Sep 2023, Capture anywhere |
| `share-sheet` | Scrappi 16 | 2 | Sep 2023, Capture anywhere |
| `copy-paste` | Scrappi 17 | 1 | Sep 2023, Capture anywhere |
| `ai-flow` | Scrappi 20 | 1 | Apr 2024, Prove the intelligence layer |
| `ai-features` | Scrappi 21 | 3 | Apr 2024, Prove the intelligence layer |

Left out: the "Acorn" image on slide 21 (unclear third-party mark). Slides 10, 15, 16, 20, and 21 also had unmarked screens (the redesigned home page, capture flows, a second phone, the AI flow, and the AI features); they were added so every screen in the deck is represented.

## Source

Figma `Final` page, slides Scrappi 1-23 (`298:2617` through `298:2522`).
Slide 9 repeats slide 6's process text; slide 21 has placeholder bullets.

## Open questions

See [QUESTIONS.md](../QUESTIONS.md) items 14-16.
