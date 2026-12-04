# Agent knowledge base

## Active iteration: version 2

### Start a new agent session here

1. Read [AGENTS.md](../AGENTS.md), then this active section and the current
   contract in [VERSION-2-PLAN.md](VERSION-2-PLAN.md).
2. Inspect `git status --short --branch` and recent commits. Continue from the
   requested/current branch; do not switch to `main` as a setup step.
3. Use `portfolio.*` in [CONTENT.md](CONTENT.md), the strict schema, and the
   components below. The v1 references and old delivery records are not a backlog.
4. Scope the requested change, preserve user work, then run the checks below.
   Commit or push only when requested, with verified human attribution.

The approved v2 checkpoint is `d7780f5`. After trying a separate `version-2a`
direction, the user explicitly returned to v2. The unfinished experiment was
preserved in a local stash named
`version-2a exploration before restoring version-2`; use `git stash list` to
inspect local state, not a hardcoded stash index. Do not apply or resume it
without a new request. There is no active taste-skill runtime or design kit
in the restored repository.

Use the tracked documentation as the handoff between agents and machines.
Memories should hold only durable technical/workflow invariants, not current
branch status, personal profile details, absolute local paths, or temporary
tool-authentication results.

Start with [VERSION-2-PLAN.md](VERSION-2-PLAN.md). The user has explicitly
requested a personal portfolio organized around Present / Past / Future,
with work detail pages and a hiring/collaboration path. The sections below
this update document the tagged v1 implementation, not v2's page structure.

- `src/pages/index.astro`: continuous Present -> About -> cursor bridge ->
  rewind archive -> pivot -> Future.
- Pixel flips (`src/scripts/flip.ts`, `src/scripts/flip-scenes.ts`): a scene is
  a tall section with a sticky stage; scrolling through it moves every filled
  square of one pixel phrase to a square of the next, each turning over (RGB
  back) on its own random delay with a gentle left-to-right sweep. The hero
  scene (`[data-hero-flip]`) uses the name's own geometry from
  `pixelGeometry()` and flips into `portfolio.about.flip` while the rest of the
  hero fades. Phrases use the wordmark glyphs in `pixel.ts` (`PIXEL_CHARACTERS`);
  the schema checks they spell their sentence. Reduced motion, no JavaScript,
  or a stage that does not fit keep plain text in normal flow.
- `src/components/AboutMe.astro`: `portfolio.about` cards with pixel-art SVG
  drawings defined as character grids, hover micro-animations (steam, key
  wave, click, blink and tail wag, books lift, checklist ticks), and
  scroll-arrival where supported. The heading is visually hidden after the hero
  flip, which already shows it.
- `src/components/RewindArchive.astro`, `src/scripts/story.ts`: bounded desktop
  visual rewind with native scroll and Previous/Next controls. The scroll is a
  sequence of one-stage steps (`rewindSteps`/`rewindState`): each group starts
  with an intro step where `.rewind-intro` shows its title large in the middle,
  then moves and scales it onto the rail's group title before the group's
  first card fades in; each project then holds a step. Projects stack
  downwards and the track rises as you scroll (`trackOffset`); a group's cards
  drift up as they leave and the next group rises in. The wheel is
  never intercepted. Small/short/reduced-motion screens get normal document flow.
- `src/components/FutureChapter.astro`: shared concepts on home and the
  dedicated Future route, with RGB accents and pointer-local pixel scattering.
- `src/pages/past.astro`: "At Microsoft." and "Before that." chapters
  (explicit project `collection`) and a visible career timeline.
- `src/pages/future.astro`: independent concepts with visible rationale; each
  card links to its concept page.
- `src/pages/future/[slug].astro` + `src/styles/concept.css`: one page per
  concept (`portfolio.future.experiments[].concept`) with the case-study type
  scale: an interactive sketch (`illustration`), the problem, the ambition,
  an optional "In practice" chapter (`practice.cases` drawn with
  `Vignette.astro`, or NoDesign's `practice.examples` in
  `NoDesignExamples.astro`), how it could work (opened by an optional
  `secondary` sketch), and open questions. `ConceptSketch.astro` renders any
  sketch type from `src/components/concepts/`: `desk` (pick up, carry, put
  back; `desk-sketch.ts`), `multitasking` and `nodesign` (phases on native
  radios read by CSS `:has()`, with a meter from `concept-sketch.ts`; NoDesign
  booking in `nodesign-sketch.ts`), and `fabric` (devices composing a task;
  `fabric-sketch.ts`). Controls that need scripts start disabled. Sketch copy,
  including labels inside the stage, lives in CONTENT.md.
- `src/pages/work/[slug].astro` + `src/styles/case-study.css` +
  `src/scripts/case-study.ts`: nine project pages. A `stage: "case-study"`
  page has a pixel-type project name, facts, and a "What changed" figure strip,
  then numbered chapters: context (the brief as a large question, a lead, a
  business/people/opportunity grid, contribution with skills and tools), one
  dated `story` (each moment may carry a figure, a quote, and up to two
  visuals), the outcome, and learnings. An optional `system` field (one centre,
  exactly six parts) renders `SystemMap.astro`, a text-based explainer that
  replaces the generic illustration at the top of the page. An optional
  `canvas` field (five working groups) renders `SpatialCanvas.astro` and
  `src/scripts/spatial-canvas.ts` instead: a viewport onto a canvas three
  screens wide and two tall that pans by drag or arrow keys, settles on the
  nearest group, marks off-screen groups at its edges, and shows a minimap.
  Without JavaScript it shows the whole canvas with disabled controls; with
  reduced motion it does not travel on its own. A project has one explainer.
  An optional `videoIntro` introduces a local recording. `stage: "placeholder"` renders known
  context with a "case study in progress" notice and no evidence claim.
- Case-study interactions are progressive: a stepped pixel reading-progress
  bar, a story rail that fills in whole cells with an RGB active marker, a
  read-along brief, split-flap figures, a pixel trace under the display
  names, and static slide compositions; groups of several images
  dissolve gently at the edges through a short band of small pixels (`src/scripts/pixel-edge.ts`, re-cut on resize). Avoid
  reveal or scroll-linked motion on these masked, blended frames; it lags.
  Images are intentionally not zoomable.
  Reduced motion skips the read-along and scramble; all type
  sizes and squares derive from `--pixel-size`.
- `docs/projects/`: the per-project working record (sources, Figma node IDs,
  unpublished details) and `QUESTIONS.md` for the user. Not published.
- `src/assets/work/<slug>/*.webp`: project visuals cropped from the Figma
  portfolio, referenced from CONTENT.md as `"<slug>/<name>"` and validated
  by the schema. The homepage rewind lists every project, Microsoft first.
- `src/scripts/kinetic.ts` (mounted once by `Portfolio.astro`): the shared,
  progressive motion vocabulary. `data-scramble`/`data-count-up` decode text
  or figures once in view (real text stays in a visually hidden copy);
  `data-read-along` + `Words.astro` light statements word by word;
  `data-pixel-trace` moves three RGB cells along the hovered line's baseline
  in whole steps without altering the text (host: closest link or
  `data-pixel-host`; precise pointers only); `data-pixel-reveal` dissolves a visual out
  of `--pixel-size` cells. Reduced motion and no-JavaScript show final text.
- Rewind grouping: each group starts with a `.rewind-group-start` heading
  (large in normal flow, visually hidden when pinned). When pinned, the rail's
  decorative `.rewind-group` shows the current group, its count, and one
  half-cell dot per project; each group's title arrives through its intro step.
- `src/layouts/Portfolio.astro`, `src/styles/portfolio.css`: shared shell,
  navigation, contact, responsive editorial layout and native page transitions.
- `src/components/TimeIllustration.astro`, `WorkCard.astro`: original
  explanatory visuals, not fake product screenshots.
- `src/scripts/preview.ts`: shared local preview depth/inspection reticles
  and scroll-coupled pivot typography. It leaves links and hit areas in place,
  resets on leave/scroll/blur, and respects coarse input and reduced motion.
  `TimeIllustration.astro` consumes the preview offsets for layered windows
  and pointer-triggered connector drawing.
- `docs/CONTENT.md` -> strict `portfolio` schema -> rendered pages. Existing
  v1 YAML fields/components remain for reference and do not drive v2's layout.
- Shared `Layout.astro` still owns fonts, icons, and the before-paint theme.

### Pixel opening

The user explicitly restored the v1 pointer-reactive `PixelHero.astro` name.
It replaces the hourglass on home, keeps one real text `h1`, and fits even
320px layouts. Reduced motion disables pointer movement. The opening assembles
the name pixel by pixel on the page colour before the rest of the page appears.
The user-authorized photo is a local monochrome derivative at
`src/assets/paritosh-pixels.png`: a 96x128 grid enlarged with nearest-neighbour
sampling, sixteen greys, no dithering. Only the derivative is tracked, not
the original. The current hero is an editorial composition: full-width,
staggered name lines, a portrait tucked into the upper-right negative space,
and two small captions below. On mobile the portrait moves above the name
and the surname uses a tighter right alignment. No-JavaScript layout keeps
the portrait in flow. `textBitmap` accepts optional line indents; the existing
unindented callers retain their geometry. The hero flip paints its own canvas
over the hidden name canvas while it runs.

`PixelJourney.astro` owns the bounded opening;
`src/scripts/journey.ts` paints its deterministic frames.
`portfolio.motion` owns labels. The opening runs on every homepage load:
5.1 seconds initially and 2.7 seconds on repeats. `portfolio-intro-seen`
selects the pace, never suppresses the opening. It starts on the page colour
of the active theme with a single pixel at the first pixel of the "P"
(`blink`: 1.5/0.7 seconds, blinking briefly, labelled just above it). The
rest of the name then lights pixel by pixel in a seeded random order,
sparse and slow, then accelerating (`name`: 2.1/1.1 seconds). Finally the
page draws itself: stationary patches reveal in a random-dominant pattern with
a top bias and a smaller bias from both sides (`reveal`: 1.5/0.9 seconds),
while the finished name stays on top, exactly over the hero's own canvas.
A new seed is chosen once per run; the reveal has no straight moving edge.
There is no outward wave, fill-then-peel phase, global fade, zoom, or separate
text reveal. Name pixels and mask tiles use the name's filled square:
`PixelHero.astro` exposes `pixelGeometry()` (filled squares in viewport
pixels, in bitmap order, so the first is the first pixel of the name),
`--hero-pixel-size`, and `pixelheromeasure`.
Mask pitch equals that size, with device-pixel snapping to avoid seams;
it does not divide by the cursor fill factor. While the name is unmeasured,
keep a blank page-colour cover rather than displaying a wrongly placed pixel.
If the page is scrolled when the opening begins (a restored reload), it plays
at the top and the scroll position returns afterwards.
Resize measurements update the opening.
Cursor and footer geometry retain their shared `--pixel-size`.
Historical button perimeter accents derive from that token if reused; they
are not mounted by the active v2 shell.
Fonts, `pixelheroready`, and portrait decoding settle before any
patch opens (the finished name holds until then), with a bounded readiness
deadline. Native transition snapshots
are suppressed while the opening flag is present; internal transitions are
unchanged once it clears.

There is no visible opening skip button. Escape dismisses it, with
screen-reader guidance and focus on the dialog itself. It is replayable from Chapters; hidden initial tabs defer it.
Reduced motion and direct anchor navigation bypass it, but a reload at an
anchor still plays it. A head watchdog reveals the site if initialization
fails; no-JavaScript visitors see the semantic page.

The user removed the Present-to-Past starfield travel: links to the Past are
ordinary links. Background content is inert only while the opening is active.
Keep cleanup on pagehide for back/forward-cache restoration.

The user explicitly requested a persistent header in the revised architecture.
The header shows the brand name as text; the hero name no longer docks into it.

The user subsequently requested the v1 cursor and footer animation back:
`Passes.astro` is the bridge between About and the archive: `portfolio.journey.from`
("That's me.") and the `portfolio.craft` heading, the Design / Code / Words /
People passage with the cursor assembling beside it, then `journey.title` with
a nudging pixel arrow. Both journey lines are editorial type with read-along
words; the user found pixel lettering too heavy for sentences.
Its RGB assembly and measurement helper are retained. The shared portfolio
shell renders `PixelTransition.astro` directly before the footer on every
route. It uses the cursor frame when present; standalone routes resolve the
shared `--pixel-size` CSS token via the decorative element's computed font
size. Do not require a hidden cursor scene to make another route's footer work.

Work detail pages, concepts, case-study paragraphs, and footer content use
natural heights and tighter editorial spacing. The revised desktop archive
is intentionally pinned for the visual rewind, not spaced into empty screens.
Do not hide rationale/history or insert full-screen gaps to reduce copy.
Chapter navigation remains collapsed, with a visible Future shortcut.
No scroll lock or mandatory snapping is added.
The first Past card is visible as soon as the archive enters the viewport.
Previous/Next jump to a project's own step, past any group intro; the scene
height is one stage per step.
Future is not a second archive of employer work. Past explicitly identifies
Microsoft contributions while retaining exploration/shipping caveats.

### Shared workflow and validation

- Astro static site, TypeScript, vanilla client scripts and local Geist fonts;
  no React, external design runtime, or new framework is required.
- Use Node 20+ and the npm lockfile. Run `npm ci` on a fresh checkout, not as
  routine repair when dependencies are already present.
- `npm run dev` serves `http://localhost:4321/portfolio-site/`.
  Keep the `/portfolio-site/` deployment base in links and asset paths.
- Run `npm run build`, then `npm run test:content`, then `git diff --check`.
  The build includes `astro check`; tests inspect `dist/`, not the source.
  Documentation-only edits do not need a rebuild unless frontmatter changes.
- UI checks: 320px, tablet, desktop; both themes; explicit theme opposite to
  the OS; keyboard focus; reduced motion; native navigation; no overflow;
  name-sized opening pixels and shared cursor/footer sizing; joined footer.
- Preserve storage when testing `portfolio-theme`. Sample actual viewport
  dimensions and wait for ResizeObserver/canvas geometry, not an arbitrary
  short delay. Shared tabs can be hidden and pause motion; do not fake page
  visibility or claim a foreground visual check from a static sample.
- The Pages workflow builds and runs content tests on `main` pushes or manual
  dispatch. It does not run `astro check`; keep the local build check.

### Local media and remaining editorial work

The pre-Microsoft case studies come from the `Final` page of the Figma
portfolio, read through the Figma MCP server; see
[projects/README.md](projects/README.md) for sources, grouping, and status.
Every Microsoft project is now a case study, and every Future concept has its
own page and interactive sketch.
Tool availability and authentication can change, so check the current Figma
connection when a task requires it. The supplied local PDF and profile informed
the Microsoft summaries. The user authorized naming the pre-Microsoft projects.
The supplied screenshot corroborates the Microsoft role progression; use
Present for the ongoing role rather than claiming a future departure occurred.

Review copies and JPEG posters are prepared in ignored `.local/review/`:
`spatial-desktop`, `ai-prototyping`, and `ai-workflow`. Keep their audio:
`spatial-desktop.mp4` is an unmodified copy of the supplied `canvas-desktop.mp4`,
because an earlier transcode had dropped its sound. Employer case-study
images (Microsoft account home, AI across Microsoft products, Canvas desktop, and
Developer experience on Windows) live in `.local/work/` with their own
`compositions.json`; story visuals marked `local: true` render only in
development via `src/local-work.ts` (which re-reads the manifest when it
changes) and `/local-work/`. They are review
derivatives of the user-supplied recordings, not public assets. Production
builds render an evidence notice instead of video. The Vite plugin in
`scripts/review-media.mjs` serves only these named files during development,
with byte ranges for seeking. It returns explicit 404s if copies are absent.

Work cards show a project's Figma-derived `cover` when it has one, greyscale
until hover or focus. Microsoft work without a publishable cover uses `art`
(`ProjectArt.astro`): a project-specific vector scene (canvas, home, usage, or
terminal) whose screens show the local screenshots named in `art.local` on the
development server only, and a vector rendering of the same screens in
production. Anything else uses the explanatory diagrams. Private
recordings/posters stay on the development-only review pages; do not promote
incidental employer screens into public thumbnails.

To reproduce locally on another machine, obtain cleared review copies and
place matching `.mp4` and `.jpg` files in `.local/review/`; do not commit them.
The page content describes the recording's purpose; review copies keep their
sound, with native controls, no autoplay, and no eager video download.

Next editorial iteration: answer the remaining `docs/projects/QUESTIONS.md`
items and adjust case-study copy. Future concepts are independent ideas, not
newly attributed past work, and must not link to `/work/` pages.
Do not treat this iteration as a public launch or commit/push it unasked.

Validation remains `npm run build && npm run test:content`, then browser
checks. Tests cover every route, content parity, case-study and placeholder
rendering, self-hosted project visuals, base-aware links, contact, blocked
codenames, and exclusion of private recordings from production. Native transitions are
progressive enhancement; unsupported browsers use normal document navigation.

---

## Version 1 reference (historical)

Everything below documents the tagged v1 implementation, including its
page hierarchy, pre-work CTA, and button accents. Reuse shared helper details
only where the active v2 contract calls for them. The active implementation
map and setup procedure are above; do not execute old layout requirements
or branch advice as new tasks.

Read [the repository rules](../AGENTS.md) first. This file explains where the
current implementation lives and why its non-obvious constraints exist.
[CONTENT.md](CONTENT.md) owns the narrative; [CONCEPT.md](CONCEPT.md) is archived
design exploration, not a backlog. There is no instruction to install Hairline.

## Start here

1. Inspect `git status --short`, the current branch, and recent history.
2. Read the relevant content fields and implementation files below.
3. Keep the requested change narrow. Preserve the approved visuals and copy.
4. Build, run content tests, and validate affected UI behavior before committing.
5. Commit/push only when requested, using human attribution exclusively.

## Version 1 product and page flow

The site positions a hands-on product partner for founders and small teams:
AI product planning, design/engineering, and practical AI-assisted workflows.
The primary conversion is a focused conversation, currently free, booked with
the calendar action in the content document. LinkedIn is secondary.

Page order:

1. Normal-flow header: pixel brand, navigation, custom SVG theme toggle.
2. Interactive RGB pixel hero and conversation invitation.
3. Compact credibility rows with roles below company names.
4. AI product/workflow help.
5. Scroll-built cursor: Design, Build, Lead, One picture.
6. Contextual booking invitation immediately before experience/outcomes.
7. Experience markers and anonymous milestones.
8. About.
9. Pixel transition into the opposite-colour conversation footer.

Keep approved outcomes and their qualifications in the content document.
Do not treat cohort acceptance as funding, imply sole authorship of team
outcomes, or republish identifying project names from historical material.

## Implementation map

| File | Responsibility |
| --- | --- |
| [CONTENT.md](CONTENT.md) | YAML copy, metadata, labels, links; Markdown editorial guidance is not rendered |
| [site-content.ts](../src/site-content.ts) | Strict content validation, including animation tuple shapes |
| [index.astro](../src/pages/index.astro) | Page structure, SVG controls, responsive layout, button pixel renderer |
| [Layout.astro](../src/layouts/Layout.astro) | Fonts, global tokens, before-paint theme controller, icon metadata, reveals |
| [pixel.ts](../src/scripts/pixel.ts) | Shared sizing, palette, scattering, canvas and bitmap helpers |
| [PixelHero.astro](../src/components/PixelHero.astro) | Wordmark with pointer-driven RGB channel separation |
| [Passes.astro](../src/components/Passes.astro) | Scroll-built cursor and canonical `--pixel-size` publisher |
| [PixelTransition.astro](../src/components/PixelTransition.astro) | Normal-flow transition, colour cycling, whole-tile repulsion |
| [generate-icons.mjs](../scripts/generate-icons.mjs) | Rebuilds ICO/PNG assets from the SVG favicon |
| [site.webmanifest.ts](../src/pages/site.webmanifest.ts) | Static manifest generated from content and deployment base |
| [content.test.mjs](../tests/content.test.mjs) | Built-copy, link, accessible-label, CTA placement, and raster-icon checks |
| [astro.yml](../.github/workflows/astro.yml) | GitHub Pages build, content checks, deployment |

Astro renders a static site with vanilla client scripts and canvas, not React
or Hairline. Fonts are local Geist, Geist Mono, and Geist Pixel.

## Editing recipes and pitfalls

### Content

Edit quoted YAML fields in `CONTENT.md`; development imports them directly.
There is no copy generator. Production needs a rebuild. A new copy field needs
a matching strict schema field, rendering call site, and relevant parity
expectation. Reuse booking fields rather than duplicating URLs.

### Theme

The inline head controller in `Layout.astro` resolves a saved light/dark choice
before paint. Without a saved choice it follows the OS. Its `themechange`
event refreshes hero, cursor, and transition canvases. The footer has its own
opposite-palette tokens; bottom texture uses its local ink triplet.

Changing the OS alone must not override a saved choice. When testing OS
following, temporarily remove only `portfolio-theme`, then reload or send the
corresponding storage event. Restore the user's original choice afterwards.
Test both mismatches: dark site/light OS and light site/dark OS.
Keep the explicit-dark and no-JavaScript system-dark CSS declarations aligned.
Blocked storage warns but must not prevent toggling for the current page.

### Pixels and the footer

Shared size means the **filled square**, not the cursor cell's full spacing.
Use the illustrated cursor frame as the measurement reference, not each
canvas's viewport. V1 button accents use quarter-size squares. In active v2,
opening tiles instead use the name's `--hero-pixel-size`, as documented above.

The transition is about `68svh` in normal motion and `5rem` in reduced motion.
Its front follows scroll near viewport centre; selected grid blocks cycle
through page/footer colours and RGB, mostly above the front. Pointer movement
repels intact squares, unlike the hero's RGB splitting.

The canvas first paints opaque page colour. Only settled, immovable tiles
form the joined footer silhouette. This is deliberate: a rectangular backing
hides the page-coloured holes, and adjacent fractional rectangles can show
seams. Do not substitute gradients or a decorative footer-top border.

Button particles are a sparse perimeter, not the button's background. They
use pointer events and CSS easing rather than a continuous animation loop.
Preserve resets on leave, cancellation, touch, blur, and motion changes.

### Favicons

Edit [the source SVG](../public/favicon-arrow.svg), then run
`npm run icons:generate`. Commit its generated public assets together:
16/32px PNG, 16/32/48px ICO, 180px Apple, and 192/512px Android icons.
Raster generation keeps hard edges; home-screen icons have an opaque paper
background and padding. SVG is an enhancement, not the only browser format.
The manifest uses normal browser display; no standalone/PWA experience is implied.

## Run and verify

Use Node 20+ and the npm lockfile. On a fresh checkout, run `npm ci`.

```sh
npm run dev
# Open http://localhost:4321/portfolio-site/

npm run build
npm run test:content
git diff --check
```

`npm run build` includes Astro's type check. Content tests inspect `dist/`,
so running them against an old build is not sufficient. CI builds with Astro
and then runs content tests; do not assume CI replaces the local type check.

For affected UI, verify:

- 320px, 768px, 1044px, and a wide desktop: header controls fit; rows and CTAs
  wrap consistently; no horizontal overflow or moving labels.
- Both effective themes, saved preference after reload, OS-following without
  an override, keyboard operation/focus, and reduced motion.
- Footer top matches the page; bottom matches the footer exactly. Repelled
  squares expose page colour, with no rectangular underpaint or join line.
- Cursor and footer transition share filled-square size after resizing;
  v1 button accents remain quarter-size. Intrinsic brand artwork has its own grid.
- Icon/manifest requests succeed under the deployment base.

In the shared browser, confirm actual `innerWidth` after resizing and allow
layout/canvas observers to settle before sampling. Preserve existing storage.
Use keyboard navigation when checking `:focus-visible`; pointer focus is not
equivalent. Canvas readback warnings during inspection are not app exceptions.

## Publishing and history

GitHub Pages is configured for `https://paari.github.io/portfolio-site/`.
Asset paths must use the normalized Astro base, not root-relative shortcuts.
Pushing `main` triggers the deployment workflow.

Main history was previously normalized to human attribution. Some older
feature branches retain pre-rewrite ancestry. Continue the user-selected
branch; do not switch to `origin/main` automatically. Fetch and inspect
divergence before integrating an existing branch.
Do not resurrect old ancestry or force-push to resolve it automatically.
Past approval for a rewrite is not standing permission for future rewrites.
