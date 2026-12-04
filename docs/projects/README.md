# Projects

The working record for every project on the site: the story behind it,
where each claim and visual came from, and what is still open. Your original
list stays local in `docs/Projects.md` (git-ignored, because it names internal
codenames and this repository is public). Questions that block publishing
details are collected in [QUESTIONS.md](QUESTIONS.md).

These notes are not published. Approved site copy lives in the `portfolio.projects`
and `portfolio.future` frontmatter of [CONTENT.md](../CONTENT.md). When a
project changes, update its note here and its copy there; the build and
content tests check the site against CONTENT.md.

## How the work is grouped

The site tells one story, Present -> Past -> Future. The work fits that story:

| Chapter | Meaning | Projects |
| --- | --- | --- |
| **Past / At Microsoft.** | Employer work on the Windows Experience team. Exploration is labelled as exploration, not shipped features. | Canvas desktop, Microsoft account home, AI across Microsoft products, Developer experience on Windows |
| **Past / Before that.** | Products shaped with founders and clients through Rubico, plus one founder product of my own. | PixSeat, Scrappi, ISM FAST, DoRemember, e-hallpass |
| **Future** | Independent concepts. Not client or employer work. | Future of multitasking, NoDesign, Fluid continuity |

The homepage's "Going back to the past" rewind travels backwards in time:
Microsoft first, then earlier work from newest to oldest. Every project
appears there, grouped under "At Microsoft." and "Before that.", and on
the Past page, with its own page under `/work/<slug>/`.

DoRemember connects Past and Future: its device-to-device sync idea is the
seed of the Fluid continuity concept.

## Status

| # | Project | Note | Site page | Stage | On homepage |
| --- | --- | --- | --- | --- | --- |
| 01 | Canvas desktop | [microsoft/canvas-desktop.md](microsoft/canvas-desktop.md) | `/work/canvas-desktop/` | Case study (visuals and recording local until cleared) | Yes |
| 02 | Microsoft account home | [microsoft/account-home.md](microsoft/account-home.md) | `/work/account-home/` | Case study (visuals local until cleared) | Yes |
| 03 | AI across Microsoft products | [microsoft/ai-across-microsoft.md](microsoft/ai-across-microsoft.md) | `/work/ai-across-microsoft/` | Case study (visuals local until cleared) | Yes |
| 04 | Developer experience on Windows | [microsoft/windows-developer-experience.md](microsoft/windows-developer-experience.md) | `/work/windows-developer-experience/` | Case study (visuals local until cleared) | No |
| 05 | PixSeat | [before-microsoft/pixseat.md](before-microsoft/pixseat.md) | `/work/pixseat/` | Case study | Yes |
| 06 | Scrappi | [before-microsoft/scrappi.md](before-microsoft/scrappi.md) | `/work/scrappi/` | Case study | Yes |
| 07 | ISM FAST | [before-microsoft/ism-fast.md](before-microsoft/ism-fast.md) | `/work/ism-fast/` | Case study | Yes |
| 08 | DoRemember | [before-microsoft/doremember.md](before-microsoft/doremember.md) | `/work/doremember/` | Case study | No |
| 09 | e-hallpass | [before-microsoft/e-hallpass.md](before-microsoft/e-hallpass.md) | `/work/e-hallpass/` | Case study | Yes |
| F1 | Future of multitasking | [future/future-of-multitasking.md](future/future-of-multitasking.md) | `/future/future-of-multitasking/` | Concept with interactive sketch | Future chapter |
| F2 | NoDesign | [future/nodesign.md](future/nodesign.md) | `/future/nodesign/` | Concept with interactive sketch | Future chapter |
| F3 | Fluid continuity | [future/fluid-continuity.md](future/fluid-continuity.md) | `/future/fluid-continuity/` | Concept with interactive sketch | Future chapter |

## Sources

- **Pre-Microsoft work:** the `Final` page of the Figma portfolio
  ([file](https://www.figma.com/design/z9zgfxcnPMazgLLS1GmFvu/Portfolio?node-id=127-1146)),
  read through the Figma MCP server. Each deck has a cover with role, duration,
  team, skills and tools; challenge; timeline; deep dives; results; and learnings.
  Each note lists its slide node IDs so the source can be re-checked.
- **Microsoft work:** the earlier profile and the role history already on the site,
  plus your descriptions, design files, presentations, and research boards (each
  note lists them). Local review recordings exist in ignored
  `.local/review/`; they are development-only and not cleared for publication.
- **Future:** your notes and briefs for each concept, your local NoDesign repository,
  and DoRemember's "The Vision" slide.

## Visuals

Visuals are **slide compositions**: the image layers Paritosh marked exportable
in the Figma portfolio, placed exactly as they sit on their slide (staggered
rows, overlapping phones, collages), so each group carries the slide's meaning
while the site's text stays live. Images are not zoomable.

- Pieces are WebP files (at most 1600px wide) in `src/assets/work/<slug>/`.
- `src/assets/work/compositions.json` records each composition's slide-pixel
  size and every piece's position, size, stacking depth, shadow, and radius.
  The schema validates it and fails the build if a piece is missing.
- A story moment lists up to three compositions with one description each
  (`visuals: [{ composition, alt }]`); pieces themselves are decorative.
- `<slug>/cover.webp` is a flattened copy of one composition, used on cards.
- On the page, each composition sits in a frame whose shape stays between
  1.25:1 and 3:1 (1:1 to 2:1 on small screens) and whose height is capped, so
  groups fit the reading column. Very wide rows are cropped at the sides. The
  edges of groups with several images dissolve gently through a short band of
  small cells (0.4 x `--pixel-size`, 4 cells deep) whose density ramps from
  about a third at the edge to solid inside; single images keep a clean edge (see
  `src/scripts/pixel-edge.ts`), and in the light theme the frame multiplies
  into the paper so white slide backgrounds disappear.
- Compositions are static: no reveal animation and no scroll-linked motion
  (both were removed for smoothness). Without JavaScript the edges stay square.
- Coverage: every marked layer is used except PixSeat's workshop photos and
  Scrappi's "Acorn" image; unmarked Scrappi screens were added too. Only tiny
  cover-slide logos remain unused.

Visuals follow the narrative. Each case study is one chronological `story` of
moments (`date`, `title`, `body`, and optional `stat`, `quote`, and
`visuals`). Each composition appears once. Undated moments are allowed (the
Microsoft concepts), but dated moments should come from the source timeline.
Record any inferred placement in QUESTIONS.md. The optional `question`,
`challenge` (business, people, opportunity), `skills`, and `tools` come from
each deck's cover and challenge slides.

Visuals deliberately left out: full slides with baked-in text, photos showing
team members (PixSeat's workshop), unclear third-party marks, and the
portfolio's contact slide. Microsoft projects have no published visuals yet.

## Refreshing Figma exports

1. Mark image layers exportable in Figma (the mockup or group, not the slide).
2. List them read-only with `use_figma` (nodes whose `exportSettings` are set),
   recording each node's slide, image hash, fill mode, and slide-relative box.
3. Download originals with `download_assets` on the slide (raw images by hash)
   and node exports for groups, frames, and cropped fills.
4. Re-run the composition builder (kept outside the repo with the downloads)
   to regenerate the WebP pieces, `compositions.json`, and covers, then build
   and test.

## Adding or finishing a project

1. Update the note in this folder: story, sources, metrics, open questions.
2. Add approved copy to `portfolio.projects` in CONTENT.md. Use
   `stage: "placeholder"` until the story is ready; placeholders show a
   "case study in progress" notice and make no evidence claim.
3. Export visuals into `src/assets/work/<slug>/` as WebP and attach each one
   to the story moment it illustrates.
4. Run `npm run build && npm run test:content && git diff --check`.
