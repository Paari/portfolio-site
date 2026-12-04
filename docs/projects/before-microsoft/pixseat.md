# PixSeat

> Turning thousands of fans into a single, interactive pixel art canvas.

| | |
| --- | --- |
| Chapter | Past / Before Microsoft (client product, through Rubico) |
| Site page | `/work/pixseat/` (featured on the homepage) |
| Stage | Case study |
| Period | Nov 2024 - Mar 2025 (5 months) |
| My roles | Technical lead, product strategist, lead developer (stadium rendering engine) |
| Team | Led 2 designers and multiple developers through a rapid MVP build |
| Skills | Technical leadership, rapid prototyping, scalable architecture, algorithm design, stakeholder demos |
| Tools | Figma, Obsidian, pen and paper, G Suite, React, Notability, Jira, Gemini Pro, NotebookLM |
| Taglines | "The fan app"; Index: "Every fan is a Pixal" (site: "Every fan becomes a pixel.") |

## The challenge

- **Business problem:** large interactive stadium light shows need hardware
  installed in every seat. The client wanted a software-only solution using
  attendees' phones.
- **Technical problem:** map thousands of phones to their physical seats in
  real time and coordinate them into visuals, with minimal latency and a
  seamless experience.
- **Opportunity:** a scalable, low-cost way to deepen fan engagement and
  create shareable moments.

## What I did

1. **Discovery (120 hours).** The unknown: could Bluetooth (BLE) signals alone
   identify seats in a dense stadium? Inspired by Minesweeper and Sudoku, we
   designed a seat-identification algorithm and, without stadium access,
   tested it with small configurable seat arrangements. Three prototypes:
   a BLE test app, image rendering across multiple rectangles, and a stadium
   seat picker.
2. **Expand and focus.** Double Diamond: I led sessions with the team of 8 to
   map every feature, then prioritised an MVP for an 8-week deadline. Process:
   personas and moodboard, user flows and wireframes, prototypes, approval,
   mockups, estimates, developer handoff.
3. **Rapid design.** With one other designer and the Carbon design system we
   designed the fan app and the event operator dashboard ahead of development.
4. **Ship early.** We submitted iOS and Android builds weeks ahead with dummy
   data to absorb any app store rejections.
5. **Leadership in action.** The team's prototypes for the real-time stadium
   map ("paint" images onto seats) struggled. With a client demo approaching,
   I re-architected and single-handedly built a new rendering engine in just
   over a week, handling tens of thousands of seats with near-instant updates.

## Outcomes

| Figure | Meaning | On site |
| --- | --- | --- |
| 2k hours | MVP budget approved after discovery proved the BLE approach | Yes |
| 3 | Discovery prototypes | No (in story text only here) |
| 500 | Students rendered their school's logo and colours at a live basketball game | Yes |
| $5M | Capital investment in due diligence after the demo | Yes, phrased as "in due diligence, not a confirmed close" |

Client quote (site attribution: "The client, after the rendering engine demo"):
"I was genuinely stunned during the demo; I honestly thought we were just
looking at a Figma prototype, not the live application. The performance was
incredible. Seeing how fluid and flexible it was immediately sparked a dozen
new ideas for features we could build on top of it." The site uses the first sentence.

The MVP was delivered a week ahead of a planned test event.

## Timeline

| Date | Milestone |
| --- | --- |
| Nov 2024 | Discovery phase and prototypes; started with a challenging set of requirements and the goal of building client trust |
| Dec 2024 | Producer dashboard designs for managing stadium seats (slide says "2014 Dec", corrected) |
| Jan 2025 | Mobile app designs for fans joining events |
| Feb 2025 | Submitted iOS and Android apps; took over and rebuilt the stadium rendering module |
| Mar 2025 | Delivered the MVP, helping the client make a case for seed funding |

## Learnings

- **De-risk the core first.** The 120-hour discovery phase removed the biggest risk upfront.
- **Leadership means execution.** Rebuilding the rendering engine saved the timeline and set the quality bar.
- **A powerful demo is the best pitch.** A working demo of the hard part persuaded more than slides.

## Visuals (src/assets/work/pixseat/)

Slide compositions built from the layers marked exportable in Figma. Each piece keeps its
position on the slide (`src/assets/work/compositions.json`); `cover.webp` is a flattened
copy of `app-store` for the cards.

| Composition | Source slide | Pieces | Story moment |
| --- | --- | --- | --- |
| `seat-algorithm` | PixSeat 5 | 3 | Nov 2024, De-risk the core first |
| `process` | PixSeat 6 | 1 | Dec 2024, Expand, then focus |
| `flows` | PixSeat 7 | 3 | Dec 2024, Expand, then focus |
| `fan-app` | PixSeat 10 | 2 | Jan 2025, Design fast |
| `app-store` | PixSeat 11 | 3 | Feb 2025, Lead by building |
| `rendering-engine` | PixSeat 12 | 4 | Feb 2025, Lead by building |

Left out: the slide 5 workshop photos (two show team members, the third is the same session), kept off the site without consent.

## Source

Figma `Final` page, slides PixSeat 1-15: `298:4713`, `298:4695`, `298:4652`,
`298:4821`, `298:4771`, `298:4791`, `298:4601`, `298:4747`, `298:4704`,
`298:4641`, `298:4620`, `298:4628`, `298:4609`, `298:4735`, `298:4760`.
The challenge slide still has a placeholder tagline.

## Open questions

See [QUESTIONS.md](../QUESTIONS.md) items 9-13: tagline, quote attribution,
the $5M phrasing, sponsor logos, and team photos.
